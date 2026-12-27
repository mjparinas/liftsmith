// Turso bills every row a query reads, so queries on tables that grow must use an index (docs/decisions/database-reads.md).
// Each case is the shape of a real query (file named beside it) run through EXPLAIN QUERY PLAN on the real schema: it must
// search the table by the index named, never scan the whole table. A new query on a growing table adds its case here.
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

const { query, resetDb } = await import("./db");

const dir = mkdtempSync(join(tmpdir(), "liftsmith-idx-"));
const was = process.env.DATABASE_URL;
beforeAll(async () => {
  process.env.DATABASE_URL = `file:${join(dir, "test.db")}`;
  await resetDb();
  await query("SELECT 1");
});
afterAll(async () => {
  await resetDb();
  if (was === undefined) delete process.env.DATABASE_URL;
  else process.env.DATABASE_URL = was;
  rmSync(dir, { recursive: true, force: true });
});

async function plan(sql: string): Promise<string[]> {
  const rows = await query<{ detail: string }>(`EXPLAIN QUERY PLAN ${sql.replace(/\?\d*/g, "NULL")}`);
  return rows.map((r) => r.detail);
}

const CASES: { name: string; sql: string; uses: string[]; noScan: string[] }[] = [
  {
    name: "season programs: client's pending/active assigns (coachProgramAssign.ts assignsForClient)",
    sql: "SELECT * FROM coach_program_assigns WHERE client_id = ? AND status IN ('pending', 'active') ORDER BY created_at DESC",
    uses: ["coach_program_assigns_client"],
    noScan: ["coach_program_assigns"],
  },
  {
    name: "season programs: coach's program cohort (coachProgramAssign.ts assignsForProgram)",
    sql: "SELECT * FROM coach_program_assigns WHERE coach_id = ? AND program_id = ? AND status IN ('pending', 'active') ORDER BY created_at DESC",
    uses: ["coach_program_assigns_coach"],
    noScan: ["coach_program_assigns"],
  },
  {
    name: "season programs: team assigns (coachProgramAssign.ts assignsForTeam)",
    sql: "SELECT * FROM coach_program_assigns WHERE coach_id = ? AND team_id = ? AND status IN ('pending', 'active') ORDER BY created_at DESC",
    uses: ["coach_program_assigns_team"],
    noScan: ["coach_program_assigns"],
  },
  {
    name: "season programs: open assigns for a pair (coachProgramAssign.ts endOpen)",
    sql: "SELECT id, title FROM coach_program_assigns WHERE coach_id = ? AND client_id = ? AND status IN ('pending', 'active')",
    uses: ["coach_program_assigns_pair"],
    noScan: ["coach_program_assigns"],
  },
  {
    name: "gym imports: map gyms staff deleted (gymPlaces.ts deletedRefs)",
    sql: "SELECT source_ref FROM gym_places_deleted WHERE source_ref IN (?, ?, ?)",
    uses: ["sqlite_autoindex_gym_places_deleted_1"],
    noScan: ["gym_places_deleted"],
  },
  {
    name: "form videos: a lifter's videos as coach or client (formVideos.ts videosOf)",
    sql: "SELECT * FROM coach_videos WHERE (coach_id = ? OR client_id = ?) AND ready = 1 ORDER BY at DESC LIMIT 300",
    uses: ["coach_videos_pair", "coach_videos_client"],
    noScan: ["coach_videos"],
  },
  {
    name: "form videos: the notes on a page of videos (formVideos.ts notesOf)",
    sql: "SELECT * FROM coach_video_notes WHERE video_id IN (?, ?, ?) ORDER BY video_id, ms, at",
    uses: ["coach_video_notes_video"],
    noScan: ["coach_video_notes"],
  },
  {
    name: "form videos: the pair's oldest past the keep (formVideos.ts finishVideo)",
    sql: "SELECT * FROM coach_videos WHERE coach_id = ? AND client_id = ? AND ready = 1 ORDER BY at DESC LIMIT -1 OFFSET ?",
    uses: ["coach_videos_pair"],
    noScan: ["coach_videos"],
  },
  {
    name: "form videos: a client's unfinished uploads (formVideos.ts dropStale)",
    sql: "SELECT * FROM coach_videos WHERE client_id = ? AND ready = 0 AND at < ?",
    uses: ["coach_videos_client"],
    noScan: ["coach_videos"],
  },
  {
    name: "form videos: everything between a coach and client (formVideos.ts dropPairVideos)",
    sql: "SELECT * FROM coach_videos WHERE (coach_id = ? AND client_id = ?) OR (coach_id = ? AND client_id = ?)",
    uses: ["coach_videos_pair"],
    noScan: ["coach_videos"],
  },
  {
    name: "form videos: an account's videos when it's deleted (formVideos.ts dropVideosOf)",
    sql: "SELECT * FROM coach_videos WHERE coach_id = ? OR client_id = ?",
    uses: ["coach_videos_pair", "coach_videos_client"],
    noScan: ["coach_videos"],
  },
  {
    name: "form videos: notes on one video (formVideos.ts addNote)",
    sql: "SELECT COUNT(*) AS n FROM coach_video_notes WHERE video_id = ?",
    uses: ["coach_video_notes_video"],
    noScan: ["coach_video_notes"],
  },
  {
    name: "gym chains: a chain's branches (gymChains.ts chainPage)",
    sql: "SELECT id, name FROM gym_places WHERE chain = ? AND chain <> '' AND hidden = 0 LIMIT 2000",
    uses: ["gym_places_chain"],
    noScan: ["gym_places"],
  },
  {
    name: "gym chains: each chain's counts (gymChains.ts refreshChains)",
    sql: "SELECT chain, COUNT(*) AS n, COUNT(DISTINCT city_slug) AS c FROM gym_places WHERE chain <> '' AND hidden = 0 GROUP BY chain",
    // Walks the partial index from end to end: it holds only gyms in a chain, never the whole table.
    uses: ["SCAN gym_places USING INDEX gym_places_chain"],
    noScan: [],
  },
  {
    name: "gym chains: branches' websites and icons (gymChains.ts refreshChains)",
    sql: `SELECT p.chain, p.website, m.id, m.px FROM gym_places p LEFT JOIN gym_photos m ON m.place_id = p.id AND m.kind = 'icon'
      WHERE p.chain <> '' AND p.hidden = 0 AND p.website <> ''`,
    uses: ["SCAN p USING INDEX gym_places_chain", "gym_photos_place"],
    noScan: ["gym_photos", "m"],
  },
  {
    name: "gym chains: the chains big enough for the sitemap (gymChains.ts sitemapChains)",
    sql: "SELECT slug, updated_at FROM gym_chains WHERE places >= ? ORDER BY places DESC LIMIT 5000",
    uses: ["gym_chains_places"],
    noScan: ["gym_chains"],
  },
  {
    name: "community: the board's top posts (community.ts board)",
    sql: "SELECT p.id FROM community_posts p WHERE p.hidden = 0 AND p.status != 'merged' ORDER BY p.votes DESC LIMIT 300",
    uses: ["community_posts_board"],
    noScan: ["community_posts", "p"],
  },
  {
    name: "community: the board's newest posts (community.ts board)",
    sql: "SELECT p.id FROM community_posts p WHERE p.hidden = 0 AND p.status != 'merged' AND p.teen = 0 ORDER BY p.created_at DESC LIMIT 100",
    uses: ["community_posts_new"],
    noScan: ["community_posts", "p"],
  },
  {
    name: "community: a lifter's own hidden posts (community.ts board)",
    sql: "SELECT p.id FROM community_posts p WHERE p.account_id = ? AND p.hidden = 1",
    uses: ["community_posts_account"],
    noScan: ["community_posts", "p"],
  },
  {
    name: "community: what a lifter voted for and follows (community.ts board)",
    sql: "SELECT post_id FROM community_votes WHERE account_id = ?",
    uses: ["community_votes_account"],
    noScan: ["community_votes"],
  },
  {
    name: "community: posts a lifter follows (community.ts board)",
    sql: "SELECT post_id FROM community_follows WHERE account_id = ? AND on_ = 1",
    uses: ["community_follows_account"],
    noScan: ["community_follows"],
  },
  {
    name: "community: a post's comments (community.ts thread)",
    sql: "SELECT * FROM community_comments WHERE post_id = ? ORDER BY created_at LIMIT 500",
    uses: ["community_comments_post"],
    noScan: ["community_comments"],
  },
  {
    name: "community: a post's timeline (community.ts thread)",
    sql: "SELECT post_id, status, note, at FROM community_updates WHERE post_id = ? ORDER BY at",
    uses: ["community_updates_post"],
    noScan: ["community_updates"],
  },
  {
    name: "community: the changelog (community.ts changelog)",
    sql: `SELECT u.post_id, p.title FROM community_updates u JOIN community_posts p ON p.id = u.post_id
          WHERE u.status = 'shipped' AND p.hidden = 0 AND p.teen = 0 ORDER BY u.at DESC LIMIT 100`,
    uses: ["community_updates_status"],
    noScan: ["community_updates", "u", "community_posts", "p"],
  },
  {
    name: "community: posts merged into a duplicate (community.ts merge)",
    sql: "UPDATE community_posts SET merged_into = ? WHERE merged_into = ?",
    uses: ["community_posts_merged"],
    noScan: ["community_posts"],
  },
  {
    name: "community: Admin › Community, newest first (community.ts adminPosts)",
    sql: `SELECT p.id, (SELECT COUNT(*) FROM reports r WHERE r.kind = 'feedback' AND r.target_id = 'p:' || p.id AND r.status = 'open') AS reports
          FROM community_posts p ORDER BY p.created_at DESC LIMIT 1000`,
    // Walks the newest posts in index order and stops at the limit; each post's reports come by index.
    uses: ["community_posts_created", "reports_"],
    noScan: ["reports", "r"],
  },
  {
    name: "community: deleting an account (community.ts communityCleanup)",
    sql: "DELETE FROM community_comments WHERE post_id IN (SELECT id FROM community_posts WHERE account_id = ? AND status = 'review')",
    uses: ["community_posts_account"],
    noScan: ["community_posts", "community_comments"],
  },
  {
    name: "club chat: a page of a club's messages (clubChat.ts clubChat)",
    sql: `SELECT m.id FROM club_messages m JOIN social_profiles sp ON sp.account_id = m.account_id
          WHERE m.club_id = ?1 AND m.hidden = 0 AND m.created_at < ?3 ORDER BY m.created_at DESC LIMIT 50`,
    uses: ["club_messages_club"],
    noScan: ["club_messages", "m"],
  },
  {
    name: "club chat: unread messages on the club list (social.ts clubs)",
    sql: `SELECT COUNT(*) FROM club_messages cmsg WHERE cmsg.club_id = ? AND cmsg.created_at > ? AND cmsg.account_id != ? AND cmsg.hidden = 0`,
    uses: ["club_messages_club"],
    noScan: ["club_messages", "cmsg"],
  },
  {
    name: "crew sessions: a club's coming sessions (clubChat.ts sessionsFor)",
    sql: `SELECT cs.id FROM crew_sessions cs WHERE cs.club_id = ?1 AND cs.starts_at > ?3 AND cs.starts_at < ?4 ORDER BY cs.starts_at LIMIT 20`,
    uses: ["crew_sessions_club"],
    noScan: ["crew_sessions", "cs"],
  },
  {
    name: "crew sessions: reminders due (clubChat.ts crewReminders)",
    sql: "SELECT id FROM crew_sessions WHERE reminded = 0 AND starts_at > ? AND starts_at <= ? ORDER BY starts_at LIMIT 200",
    uses: ["crew_sessions_due"],
    noScan: ["crew_sessions"],
  },
  {
    name: "crew sessions: the lifter's sessions around a posted workout (clubChat.ts crewTrained)",
    sql: `SELECT g.session_id FROM crew_going g JOIN crew_sessions cs ON cs.id = g.session_id
          WHERE g.account_id = ? AND cs.starts_at BETWEEN ? AND ?`,
    uses: ["crew_going_account"],
    noScan: ["crew_going", "g", "crew_sessions", "cs"],
  },
  {
    name: "admin stats: an install's first event of a kind (adminData.ts)",
    sql: "SELECT MIN(at) FROM events e WHERE e.install_id = ? AND e.name = 'workout_start'",
    uses: ["events_install_name"],
    noScan: ["events", "e"],
  },
  {
    name: "admin stats: an install's trial start (adminData.ts)",
    sql: "SELECT MIN(at) AS t FROM subscription_events s WHERE s.install_id = ? AND s.kind = 'trial_start'",
    uses: ["subscription_events_install"],
    noScan: ["subscription_events", "s"],
  },
  {
    name: "Friends: training now (social.ts trainingPeople)",
    sql: `SELECT sp.handle FROM live_sessions l JOIN social_profiles sp ON sp.account_id = l.account_id
          WHERE l.updated_at > ?2 AND sp.live = 1 AND l.account_id != ?1 ORDER BY l.updated_at DESC LIMIT 50`,
    uses: ["live_sessions_updated"],
    noScan: ["live_sessions", "l", "social_profiles", "sp"],
  },
  {
    name: "gym classes: a gym's schedule (gymClasses.ts classesOf)",
    sql: `SELECT c.id, c.name FROM gym_classes c JOIN gym_places p ON p.id = c.place_id WHERE c.place_id = ? AND p.claimed_by <> '' LIMIT 80`,
    uses: ["gym_classes_place"],
    noScan: ["gym_classes", "c"],
  },
  {
    name: "gym classes: account deletion (gymClasses.ts classDeletes)",
    sql: "UPDATE gym_classes SET account_id = '' WHERE account_id = ?",
    uses: ["gym_classes_account"],
    noScan: ["gym_classes"],
  },
  {
    name: "gym insights: a gym's visits in the last 8 weeks (gymInsights.ts gymInsights)",
    sql: "SELECT who, date, day, hour, minutes, gear FROM gym_visits WHERE place_id = ? AND date > ?",
    uses: ["gym_visits_place"],
    noScan: ["gym_visits"],
  },
  {
    name: "gym insights: clearing a gym's old visits (gymInsights.ts countVisit)",
    sql: "DELETE FROM gym_visits WHERE place_id = ? AND date < ?",
    uses: ["gym_visits_place"],
    noScan: ["gym_visits"],
  },
  {
    name: "gym insights: account deletion (gymInsights.ts visitDeletes)",
    sql: "DELETE FROM gym_visits WHERE who = ?",
    uses: ["gym_visits_who"],
    noScan: ["gym_visits"],
  },
  {
    name: "gym owner: count of claimed gyms (gymClaims.ts)",
    sql: "SELECT COUNT(*) AS n FROM gym_places WHERE claimed_by <> '' AND claimed_by = ?",
    uses: ["gym_places_claimed"],
    noScan: ["gym_places"],
  },
  {
    name: "gym owner: staff of their gyms (gymStaff.ts)",
    sql: "DELETE FROM gym_staff WHERE place_id IN (SELECT id FROM gym_places WHERE claimed_by <> '' AND claimed_by = ?)",
    uses: ["gym_places_claimed"],
    noScan: ["gym_places"],
  },
  {
    name: "Friends activity: replies to my comments (social.ts)",
    sql: `SELECT c.body FROM post_comments c JOIN post_comments pc ON pc.id = c.reply_to JOIN posts p ON p.id = c.post_id
          WHERE pc.account_id = ?1 AND c.reply_to <> '' AND c.account_id != ?1 AND p.account_id != ?1 AND c.hidden = 0`,
    uses: ["post_comments_account", "post_comments_reply"],
    noScan: ["post_comments", "c", "pc"],
  },
  {
    name: "erasing an account's comments (accounts.ts)",
    sql: "DELETE FROM post_comments WHERE account_id = ?",
    uses: ["post_comments_account"],
    noScan: ["post_comments"],
  },
  {
    name: "coach overview: coaches who see my body data (coach.ts)",
    sql: "SELECT coach_id AS id FROM coach_shares WHERE client_id = ? AND body = 1",
    uses: ["coach_shares_client"],
    noScan: ["coach_shares"],
  },
  {
    name: "leaderboard starts from who I follow (social.ts board)",

    sql: `SELECT sp.account_id, COUNT(p.id) FROM (SELECT ?1 AS id UNION SELECT followee_id FROM follows WHERE follower_id = ?1 AND accepted = 1) ids
          JOIN social_profiles sp ON sp.account_id = ids.id
          LEFT JOIN posts p ON p.account_id = sp.account_id AND p.hidden = 0 AND p.at >= ?2 AND p.at < ?3
          WHERE sp.suspended = 0 GROUP BY sp.account_id LIMIT 201`,
    uses: [],
    noScan: ["social_profiles", "sp", "posts", "p"],
  },
  {
    name: "gym import: gyms due a website read (gymEnrich.ts enrichBatch)",
    sql: "SELECT id FROM gym_places WHERE claimed_by = '' AND hidden = 0 AND website <> '' AND enriched_at < ? ORDER BY enriched_at LIMIT ?",
    uses: ["gym_places_web"],
    noScan: ["gym_places"],
  },
  {
    name: "gym import: old website icons still to measure (gymEnrich.ts measureIcons)",
    sql: "SELECT id, place_id, substr(image, 1, 4096) AS head FROM gym_photos WHERE kind = 'icon' AND px = 0 LIMIT ?",
    // A scan of this partial index reads only the icons not measured yet, never the table, and it ends up empty.
    uses: ["gym_photos_unmeasured"],
    noScan: [],
  },
  {
    name: "gym pictures: ones still to move to Blob (gymBlob.ts movePictures)",
    sql: "SELECT id, image FROM gym_photos WHERE url = '' AND (kind <> 'icon' OR px > 0) LIMIT ?",
    // Like the one above: the partial index holds only pictures not moved yet, and it ends up empty.
    uses: ["gym_photos_unmoved"],
    noScan: [],
  },
  {
    name: "gym pictures: a gym's files before its rows go (gymBlob.ts pictureUrls)",
    sql: "SELECT url FROM gym_photos WHERE place_id = ? AND kind = ? AND url <> ''",
    uses: ["gym_photos_place"],
    noScan: ["gym_photos"],
  },
  {
    name: "gym import: gyms due an AI read (gymAutoFill.ts autoFillBatch)",
    sql: "SELECT id FROM gym_places WHERE claimed_by = '' AND hidden = 0 AND website <> '' AND enriched_at > 0 AND ai_at < ? ORDER BY ai_at LIMIT ?",
    uses: ["gym_places_ai"],
    noScan: ["gym_places"],
  },
  {
    name: "AI fix-up: the next gyms that never had their go (gymAiFix.ts fixBatch)",
    sql: "SELECT id FROM gym_places WHERE ai_fix_at = 0 AND claimed_by = '' AND hidden = 0 AND pending = 0 AND website <> '' LIMIT ?",
    uses: ["gym_places_ai_fix"],
    noScan: ["gym_places"],
  },
  {
    name: "AI fix-up: a pass's latest changes and its suggestions (gymAiFix.ts fixStatus)",
    sql: `SELECT f.id, f.place_id, f.field, f.before, f.after, f.at, f.undone, f.state, p.name FROM gym_ai_fixes f
          LEFT JOIN gym_places p ON p.id = f.place_id WHERE f.job = ? AND f.state = ? ORDER BY f.at DESC LIMIT ?`,
    uses: ["gym_ai_fixes_job"],
    noScan: ["gym_ai_fixes", "f", "gym_places", "p"],
  },
  {
    name: "AI fix-up: the first run's gyms get a fresh go (gymAiFix.ts revertOldRules)",
    sql: "SELECT id FROM gym_places WHERE ai_fix_at > 0 AND claimed_by = '' AND hidden = 0 AND pending = 0 AND website <> ''",
    uses: ["gym_places_ai_fix"],
    noScan: ["gym_places"],
  },
  {
    name: "AI fix-up: the first run's changes (gymAiFix.ts revertOldRules)",
    sql: "SELECT id, place_id, field, before, after FROM gym_ai_fixes WHERE job IN (?, ?) AND state = 'applied' AND undone = 0",
    uses: ["gym_ai_fixes_job"],
    noScan: ["gym_ai_fixes"],
  },
  {
    name: "gym import: claimed and lifter-added gyms a new map gym may be (gymPlaces.ts savePlaces)",
    sql: `SELECT id, name, lat, lon, source_ref FROM gym_places WHERE claimed_by <> '' AND claimed_by > ''
          UNION SELECT id, name, lat, lon, source_ref FROM gym_places WHERE source <> 'osm' AND source > ''`,
    uses: ["gym_places_claimed", "gym_places_own"],
    noScan: ["gym_places"],
  },
  {
    name: "check-in photos: one photo for the pair (coachForms.ts photoFor)",
    sql: "SELECT data FROM coach_checkin_photos WHERE checkin_id = ? AND question_id = ? AND (coach_id = ? OR client_id = ?)",
    uses: ["sqlite_autoindex_coach_checkin_photos_1"],
    noScan: ["coach_checkin_photos"],
  },
  {
    name: "check-in photos: dropping a pair's old ones (coachForms.ts prunePhotos)",
    sql: `DELETE FROM coach_checkin_photos WHERE coach_id = ? AND client_id = ? AND checkin_id NOT IN
            (SELECT id FROM coach_checkins WHERE coach_id = ? AND client_id = ? ORDER BY sent_at DESC LIMIT ?)`,
    uses: ["coach_checkin_photos_pair", "coach_checkins_pair"],
    noScan: ["coach_checkin_photos", "coach_checkins"],
  },
  {
    name: "check-in photos: erasing an account's (coach.ts coachCleanup)",
    sql: "DELETE FROM coach_checkin_photos WHERE coach_id = ? OR client_id = ?",
    uses: ["coach_checkin_photos_pair", "coach_checkin_photos_client"],
    noScan: ["coach_checkin_photos"],
  },
  {
    name: "routine library: the browsing list (routineLibrary.ts listed)",
    sql: "SELECT id, title FROM library_routines WHERE hidden = 0 ORDER BY saves DESC LIMIT 3000",
    uses: ["library_routines_list"],
    noScan: ["library_routines"],
  },
  {
    name: "routine library: a lifter's own routines (routineLibrary.ts myLibrary)",
    sql: "SELECT * FROM library_routines WHERE account_id = ? ORDER BY updated_at DESC",
    uses: ["library_routines_account"],
    noScan: ["library_routines"],
  },
  {
    name: "routine library: the same routine published again (routineLibrary.ts publishRoutine)",
    sql: "SELECT id FROM library_routines WHERE account_id = ? AND code = ?",
    uses: ["library_routines_account"],
    noScan: ["library_routines"],
  },
  {
    name: "routine library: a lifter's stars on a routine (routineLibrary.ts libraryRoutine)",
    sql: "SELECT stars FROM library_ratings WHERE routine_id = ? AND account_id = ?",
    uses: ["sqlite_autoindex_library_ratings_1"],
    noScan: ["library_ratings"],
  },
  {
    name: "routine library: a routine's rating summed (routineLibrary.ts rateRoutine)",
    sql: "SELECT COALESCE(SUM(stars), 0) FROM library_ratings WHERE routine_id = ?",
    uses: ["sqlite_autoindex_library_ratings_1"],
    noScan: ["library_ratings"],
  },
  {
    name: "routine library: a deleted account's stars (routineLibrary.ts libraryCleanup)",
    sql: "SELECT routine_id FROM library_ratings WHERE account_id = ?",
    uses: ["library_ratings_account"],
    noScan: ["library_ratings"],
  },
  {
    name: "routine library: a deleted account's saves (routineLibrary.ts libraryCleanup)",
    sql: "SELECT routine_id FROM library_saves WHERE account_id = ?",
    uses: ["library_saves_account"],
    noScan: ["library_saves"],
  },
  {
    name: "my team: a team's chat page (teamChat.ts teamChat)",
    sql: "SELECT id, account_id, created_at, body FROM team_messages WHERE team_id = ? AND created_at < ? ORDER BY created_at DESC LIMIT 50",
    uses: ["team_messages_team"],
    noScan: ["team_messages"],
  },
  {
    name: "my team: unread team chat (teamChat.ts teamChatUnread)",
    sql: "SELECT COUNT(*) AS n FROM (SELECT account_id FROM team_messages WHERE team_id = ? AND created_at > ? LIMIT 100) WHERE account_id != ?",
    uses: ["team_messages_team"],
    noScan: ["team_messages"],
  },
  {
    name: "my team: a lifter's chat reads (teamChat.ts teamChatUnread)",
    sql: "SELECT team_id, read_at FROM team_chat_reads WHERE account_id = ?",
    uses: ["team_chat_reads_account"],
    noScan: ["team_chat_reads"],
  },
  {
    name: "my team: teams a coach asked a lifter to join (teams.ts teamsOverview)",
    sql: "SELECT t.* FROM team_invites ti JOIN teams t ON t.id = ti.team_id WHERE ti.account_id = ? ORDER BY ti.created_at",
    uses: ["team_invites_account"],
    noScan: ["team_invites"],
  },
  {
    name: "my team: who a team is waiting on (teams.ts teamsOverview)",
    sql: "SELECT account_id, created_at FROM team_invites WHERE team_id = ? ORDER BY created_at",
    uses: ["sqlite_autoindex_team_invites_1"],
    noScan: ["team_invites"],
  },
  {
    name: "my team: who left a team, for adding back (teams.ts teamsOverview)",
    sql: "SELECT account_id, left_at FROM team_left WHERE team_id = ? ORDER BY left_at DESC LIMIT 50",
    uses: ["sqlite_autoindex_team_left_1"],
    noScan: ["team_left"],
  },
  {
    name: "my team: did this athlete leave this team (teams.ts inviteToTeam)",
    sql: "SELECT COUNT(*) AS n FROM team_left WHERE team_id = ? AND account_id = ?",
    uses: ["sqlite_autoindex_team_left_1"],
    noScan: ["team_left"],
  },
  {
    name: "my team: an account's leavings, on delete (teams.ts teamDeletes)",
    sql: "DELETE FROM team_left WHERE account_id = ?",
    uses: ["team_left_account"],
    noScan: ["team_left"],
  },
  {
    name: "my team: a team's assistant coaches (teams.ts assistantsOf)",
    sql: "SELECT assistant_id FROM coach_calendar_access WHERE owner_id = ? AND scope = ? AND assistant_id IS NOT NULL",
    uses: ["coach_calendar_access_owner"],
    noScan: ["coach_calendar_access"],
  },
  {
    name: "team chat: writers' avatars (teamChat.ts avatarsOf)",
    sql: "SELECT account_id, avatar FROM social_profiles WHERE account_id IN (?, ?)",
    uses: ["sqlite_autoindex_social_profiles_1"],
    noScan: ["social_profiles"],
  },
  {
    name: "coach sharing: is this client on the coach's team (coach.ts onCoachTeam)",
    sql: "SELECT COUNT(*) AS n FROM team_members tm JOIN teams t ON t.id = tm.team_id WHERE tm.account_id = ? AND t.coach_id = ?",
    uses: ["team_members_account"],
    noScan: ["team_members"],
  },
  {
    name: "team sessions: a session's sets (teamSessions.ts pushSession, liveBoard)",
    sql: "SELECT athlete_id, exercise_id, COUNT(*) AS c FROM team_session_sets WHERE session_id = ? AND reps > 0 GROUP BY athlete_id, exercise_id",
    uses: ["sqlite_autoindex_team_session_sets_1"],
    noScan: ["team_session_sets"],
  },
  {
    name: "team sessions: a team's last sessions (teamSessions.ts lastWeights)",
    sql: "SELECT id FROM team_sessions WHERE team_id = ? ORDER BY started_at DESC LIMIT 3",
    uses: ["team_sessions_team"],
    noScan: ["team_sessions"],
  },
  {
    name: "team sessions: a coach's sessions still running (teamSessions.ts liveSessions)",
    sql: "SELECT id, team_id FROM team_sessions WHERE coach_id = ? AND ended_at IS NULL AND started_at > ? ORDER BY started_at",
    uses: ["team_sessions_coach"],
    noScan: ["team_sessions"],
  },
  {
    name: "campus clubs: clubs a leader started (earnedPro.ts clubEarnsPro)",
    sql: "SELECT id FROM clubs WHERE owner_id = ?",
    uses: ["clubs_owner"],
    noScan: ["clubs"],
  },
  {
    name: "campus clubs: a club's members (earnedPro.ts clubEarnsPro)",
    sql: "SELECT account_id FROM club_members WHERE club_id = ?",
    uses: ["sqlite_autoindex_club_members_1"],
    noScan: ["club_members"],
  },
  {
    name: "a coach taking a program back reads it by id first (coach.ts removePlan)",
    sql: "SELECT client_id, name FROM coach_plans WHERE id = ? AND coach_id = ?",
    uses: ["sqlite_autoindex_coach_plans_1"],
    noScan: ["coach_plans"],
  },
  {
    name: "team sessions: an athlete's sets, when their account goes (teamSessions.ts sessionDeletes)",
    sql: "DELETE FROM team_session_sets WHERE athlete_id = ?",
    uses: ["team_session_sets_athlete"],
    noScan: ["team_session_sets"],
  },
  {
    name: "pins: sends cut short, every two hours (pins.ts postDue)",
    sql: "UPDATE pins SET status = 'failed', error = '', updated_at = ? WHERE status = 'posting' AND updated_at < ?",
    uses: ["pins_updated"],
    noScan: ["pins"],
  },
  {
    name: "pins: videos Pinterest is processing (pins.ts postDue)",
    sql: "SELECT id FROM pins WHERE status = 'processing' ORDER BY created_at LIMIT 5",
    uses: ["pins_status"],
    noScan: ["pins"],
  },
  {
    name: "pins: what went out in the last day (pins.ts postDue)",
    sql: "SELECT kind, posted_at FROM pins WHERE posted_at > ? ORDER BY posted_at DESC",
    uses: ["pins_posted"],
    noScan: ["pins"],
  },
  {
    name: "pins: the last pin posted (pins.ts postDue)",
    sql: "SELECT kind FROM pins WHERE posted_at IS NOT NULL ORDER BY posted_at DESC LIMIT 1",
    uses: ["pins_posted"],
    noScan: ["pins"],
  },
  {
    name: "pins: the queue, oldest first (pins.ts postDue)",
    sql: "SELECT id FROM pins WHERE status = 'ready' ORDER BY created_at, id LIMIT 20",
    uses: ["pins_status"],
    noScan: ["pins"],
  },
  {
    name: "pins: an exercise made again (pins.ts addMade)",
    sql: "SELECT media_url, cover_url, status FROM pins WHERE exercise = ?",
    uses: ["pins_exercise"],
    noScan: ["pins"],
  },
  {
    name: "pins: waiting to post (pins.ts queuedCount)",
    sql: "SELECT COUNT(*) AS n FROM pins WHERE status IN ('review', 'ready')",
    uses: ["USING COVERING INDEX pins_"],
    noScan: ["pins"],
  },
  {
    name: "AI assistant: an account's events in a span of time (assistantData.ts eventsBetween)",
    sql: "SELECT body FROM sync_events WHERE account_id = ? AND at >= ? AND at < ? AND body IS NOT NULL ORDER BY at",
    uses: ["sync_events_account_at"],
    noScan: ["sync_events"],
  },
  {
    name: "AI assistant: an account's links (assistantAuth.ts linksOf)",
    sql: "SELECT id, name, host, scopes, created_at, last_used FROM assistant_links WHERE account_id = ? ORDER BY created_at",
    uses: ["assistant_links_account"],
    noScan: ["assistant_links"],
  },
  {
    name: "AI assistant: a link's tokens (assistantAuth.ts linkDeletes)",
    sql: "DELETE FROM assistant_tokens WHERE link_id = ?",
    uses: ["assistant_tokens_link"],
    noScan: ["assistant_tokens"],
  },
  {
    name: "AI assistant: a link's codes (assistantAuth.ts linkDeletes)",
    sql: "DELETE FROM assistant_codes WHERE link_id = ?",
    uses: ["assistant_codes_link"],
    noScan: ["assistant_codes"],
  },
  {
    name: "AI assistant: an access token and its link (assistantAuth.ts linkOf)",
    sql: "SELECT t.link_id, l.account_id FROM assistant_tokens t JOIN assistant_links l ON l.id = t.link_id WHERE t.token_hash = ? AND t.kind = 'access'",
    uses: ["sqlite_autoindex_assistant_tokens_1"],
    noScan: ["assistant_tokens", "assistant_links"],
  },
  {
    name: "AI assistant: expired consent requests (assistantAuth.ts authorize)",
    sql: "DELETE FROM assistant_requests WHERE expires_at < ?",
    uses: ["assistant_requests_expiry"],
    noScan: ["assistant_requests"],
  },
  {
    name: "AI assistant: expired codes (assistantAuth.ts authorize)",
    sql: "DELETE FROM assistant_codes WHERE expires_at < ?",
    uses: ["assistant_codes_expiry"],
    noScan: ["assistant_codes"],
  },
  {
    name: "Liftsmith coach: whether an account has unlimited credits (coachAiGrants.ts hasCoachUnlimited)",
    sql: "SELECT unlimited FROM coach_ai_grants WHERE account_id = ?",
    uses: ["sqlite_autoindex_coach_ai_grants_1"],
    noScan: ["coach_ai_grants"],
  },
  {
    name: "Liftsmith coach: accounts with unlimited credits (coachAiGrants.ts listCoachUnlimited)",
    sql: "SELECT g.account_id, a.email, g.granted_by, g.updated_at FROM coach_ai_grants g LEFT JOIN accounts a ON a.id = g.account_id WHERE g.unlimited = 1 ORDER BY g.updated_at DESC LIMIT 200",
    uses: ["coach_ai_grants_on"],
    noScan: ["coach_ai_grants"],
  },
  {
    name: "Liftsmith coach: an account's credits for the day, month and taste (coachAi.ts usageOf)",
    sql: "SELECT period, count, micros, input_tokens, output_tokens, cache_read, cache_write FROM coach_ai_usage WHERE account_id = ? AND period IN (?, ?, ?)",
    uses: ["sqlite_autoindex_coach_ai_usage_1"],
    noScan: ["coach_ai_usage"],
  },
  {
    name: "Liftsmith coach: account chat transcript page (coachAi.ts loadCoachChat)",
    sql: "SELECT id, role, text, at, actions, system FROM coach_ai_messages WHERE account_id = ? ORDER BY at DESC, id DESC LIMIT ?",
    uses: ["coach_ai_messages_account_at"],
    noScan: ["coach_ai_messages"],
  },
  {
    name: "Liftsmith coach: older chat page (coachAi.ts loadCoachChat before)",
    sql: "SELECT id, role, text, at, actions, system FROM coach_ai_messages WHERE account_id = ? AND at < ? ORDER BY at DESC, id DESC LIMIT ?",
    uses: ["coach_ai_messages_account_at"],
    noScan: ["coach_ai_messages"],
  },
  {
    name: "Liftsmith coach: a web Coach AI Pass (coachAiPass.ts hasCoachAiPass)",
    sql: "SELECT status, period_end FROM coach_ai_passes WHERE account_id = ?",
    uses: ["coach_ai_passes_account"],
    noScan: ["coach_ai_passes"],
  },
  {
    name: "Liftsmith coach: a store Coach AI Pass on the account's installs (coachAiPass.ts hasCoachAiPass)",
    sql: "SELECT COUNT(*) AS n FROM account_installs ai JOIN coach_ai_store c ON c.app_user_id = ai.install_id WHERE ai.account_id = ? AND c.active = 1 AND (c.expires_at IS NULL OR c.expires_at > ?) AND ai.at = (SELECT MAX(o.at) FROM account_installs o WHERE o.install_id = ai.install_id)",
    uses: ["sqlite_autoindex_coach_ai_store_1"],
    noScan: ["coach_ai_store", "account_installs"],
  },
  {
    name: "account deletion: likes the lifter gave (social.ts socialDeletes)",
    sql: "DELETE FROM post_likes WHERE account_id = ?",
    uses: ["post_likes_account"],
    noScan: ["post_likes"],
  },
  {
    name: "account deletion: mutes on both sides (social.ts socialDeletes)",
    sql: "DELETE FROM mutes WHERE muter_id = ? OR muted_id = ?",
    uses: ["mutes_muted"],
    noScan: ["mutes"],
  },
  {
    name: "account deletion: cheers given or received (social.ts socialDeletes)",
    sql: "DELETE FROM cheers WHERE from_id = ? OR to_id = ?",
    uses: ["cheers_from", "cheers_to"],
    noScan: ["cheers"],
  },
  {
    name: "account deletion: check-ins sent or received (social.ts socialDeletes)",
    sql: "DELETE FROM friend_checkins WHERE from_id = ? OR to_id = ?",
    uses: ["friend_checkins_from", "friend_checkins_to"],
    noScan: ["friend_checkins"],
  },
  {
    name: "account deletion: suggestion hides (social.ts socialDeletes)",
    sql: "DELETE FROM suggest_hides WHERE account_id = ? OR hidden_id = ?",
    uses: ["suggest_hides_hidden"],
    noScan: ["suggest_hides"],
  },
  {
    name: "account deletion: client payments (coachPay.ts)",
    sql: "DELETE FROM coach_payments WHERE coach_id = ? OR client_id = ?",
    uses: ["coach_payments_client", "coach_payments_pair"],
    noScan: ["coach_payments"],
  },
  {
    name: "voice files when an account is deleted (voiceMessages.ts dropVoicesOf)",
    sql: "SELECT * FROM coach_messages WHERE voice_path IS NOT NULL AND (coach_id = ? OR client_id = ? OR from_id = ?)",
    uses: ["coach_messages_from", "coach_messages_client", "coach_messages_pair"],
    noScan: ["coach_messages"],
  },
  {
    name: "unfinished voice uploads (voiceMessages.ts dropStale)",
    sql: "SELECT * FROM coach_messages WHERE from_id = ? AND voice_ready = 0 AND voice_path IS NOT NULL AND at < ?",
    uses: ["coach_messages_from"],
    noScan: ["coach_messages"],
  },
  {
    name: "OAuth states past their time (connect.ts)",
    sql: "DELETE FROM connect_states WHERE expires_at < ?",
    uses: ["connect_states_expires"],
    noScan: ["connect_states"],
  },
  {
    name: "OAuth states for one account (connect.ts)",
    sql: "DELETE FROM connect_states WHERE account_id = ?",
    uses: ["connect_states_account"],
    noScan: ["connect_states"],
  },
  {
    name: "Garmin ping drops old readings (connect.ts garminPing)",
    sql: "DELETE FROM cloud_readings WHERE provider = ? AND at < ?",
    uses: ["cloud_readings_provider_at"],
    noScan: ["cloud_readings"],
  },
  {
    name: "Garmin ping drops old sessions (connect.ts garminPing)",
    sql: "DELETE FROM cloud_sessions WHERE provider = ? AND start < ?",
    uses: ["cloud_sessions_provider_start"],
    noScan: ["cloud_sessions"],
  },
  {
    name: "daily job: suspensions that have run out (socialModeration.ts liftExpired)",
    sql: "UPDATE social_profiles SET suspended = 0, suspended_until = 0, notice = '', notice_reason = '', notice_at = 0 WHERE suspended = 1 AND suspended_until > 0 AND suspended_until <= ?",
    uses: ["social_profiles_lift"],
    noScan: ["social_profiles"],
  },
  {
    name: "strength standards: past year's sets (standards.ts refreshStandards)",
    sql: `SELECT account_id AS a, json_extract(body, '$.exerciseId') AS ex,
            MAX(json_extract(body, '$.weight') * (1 + json_extract(body, '$.reps') / 30.0)) AS e1
       FROM sync_events
      WHERE at > ? AND body IS NOT NULL AND json_extract(body, '$.type') = 'set'
        AND json_extract(body, '$.exerciseId') IN (?, ?)
        AND json_extract(body, '$.reps') BETWEEN 1 AND 10 AND json_extract(body, '$.weight') > 0
        AND json_extract(body, '$.injuryPct') IS NULL AND json_extract(body, '$.partId') IS NULL
      GROUP BY account_id, ex`,
    uses: ["sync_events_at"],
    noScan: ["sync_events"],
  },
];

describe("queries on growing tables use an index", () => {
  for (const c of CASES) {
    it(c.name, async () => {
      const lines = await plan(c.sql);
      const text = lines.join("\n");
      for (const idx of c.uses) expect(text).toContain(idx);
      for (const t of c.noScan) expect(lines.filter((l) => l === `SCAN ${t}` || l.startsWith(`SCAN ${t} `))).toEqual([]);
    });
  }
});

describe("filtered city gym pages use indexes", () => {
  it("reads only matching gyms and reserved addresses (gymFiltered.ts)", async () => {
    const f = await import("./gymFiltered");
    const city = (await plan(f.FILTER_CITY_SQL)).join("\n");
    expect(city).toMatch(/SEARCH gym_places USING (COVERING )?INDEX/);
    const all = (await plan(f.FILTER_ALL_SQL)).join("\n");
    expect(all).toContain("gym_places_filtered");
    const takenCity = (await plan(f.FILTER_TAKEN_CITY_SQL)).join("\n");
    expect(takenCity).toMatch(/SEARCH gym_places USING/);
    expect(takenCity).toMatch(/SEARCH gym_moves USING/);
    const takenAll = (await plan(f.FILTER_TAKEN_ALL_SQL)).join("\n");
    expect(takenAll).toContain("gym_places_filter_slugs");
    expect(takenAll).toContain("gym_moves_filter_slugs");
    for (const text of [city, all, takenCity, takenAll]) {
      expect(text).not.toMatch(/SCAN (gym_places|gym_moves)(?! USING (COVERING )?INDEX)/);
    }
  });
});
