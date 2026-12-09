import type { Message } from "@/lib/i18n";

import type { MessageKey } from "./en";
// Deutsch. Erste Übersetzung.
// The text is in src/locales/text/<prefix>.ts, beside the English.

import * as a11y from "./text/a11y";
import * as account from "./text/account";
import * as ach from "./text/ach";
import * as activity from "./text/activity";
import * as advice from "./text/advice";
import * as appearance from "./text/appearance";
import * as awards from "./text/awards";
import * as band from "./text/band";
import * as bk from "./text/bk";
import * as block from "./text/block";
import * as bmi from "./text/bmi";
import * as body from "./text/body";
import * as buddy from "./text/buddy";
import * as buy from "./text/buy";
import * as c30 from "./text/c30";
import * as cal from "./text/cal";
import * as calc from "./text/calc";
import * as callText from "./text/callText";
import * as card from "./text/card";
import * as category from "./text/category";
import * as cause from "./text/cause";
import * as chat from "./text/chat";
import * as chk from "./text/chk";
import * as cmty from "./text/cmty";
import * as coach from "./text/coach";
import * as conn from "./text/conn";
import * as cos from "./text/cos";
import * as count from "./text/count";
import * as cpg from "./text/cpg";
import * as cpl from "./text/cpl";
import * as creator from "./text/creator";
import * as crew from "./text/crew";
import * as cycle from "./text/cycle";
import * as dash from "./text/dash";
import * as delight from "./text/delight";
import * as demo from "./text/demo";
import * as dlf from "./text/dlf";
import * as dlp from "./text/dlp";
import * as dls from "./text/dls";
import * as dlt from "./text/dlt";
import * as done from "./text/done";
import * as dots from "./text/dots";
import * as egg from "./text/egg";
import * as equipment from "./text/equipment";
import * as ewb from "./text/ewb";
import * as ex from "./text/ex";
import * as exp from "./text/exp";
import * as explain from "./text/explain";
import * as extra from "./text/extra";
import * as fb from "./text/fb";
import * as ff from "./text/ff";
import * as fit from "./text/fit";
import * as fix from "./text/fix";
import * as fmt from "./text/fmt";
import * as food from "./text/food";
import * as forged from "./text/forged";
import * as friends from "./text/friends";
import * as fs from "./text/fs";
import * as ft from "./text/ft";
import * as fv from "./text/fv";
import * as game from "./text/game";
import * as gen from "./text/gen";
import * as ghost from "./text/ghost";
import * as gl from "./text/gl";
import * as gloss from "./text/gloss";
import * as goal from "./text/goal";
import * as gp from "./text/gp";
import * as gym from "./text/gym";
import * as hb from "./text/hb";
import * as hr from "./text/hr";
import * as hx from "./text/hx";
import * as imp from "./text/imp";
import * as info from "./text/info";
import * as inj from "./text/inj";
import * as ins from "./text/ins";
import * as keys from "./text/keys";
import * as lab from "./text/lab";
import * as league from "./text/league";
import * as lift from "./text/lift";
import * as link from "./text/link";
import * as lsc from "./text/lsc";
import * as lvl from "./text/lvl";
import * as map from "./text/map";
import * as mom from "./text/mom";
import * as month from "./text/month";
import * as msg from "./text/msg";
import * as msgKind from "./text/msgKind";
import * as mst from "./text/mst";
import * as mt from "./text/mt";
import * as muscle from "./text/muscle";
import * as nav from "./text/nav";
import * as note from "./text/note";
import * as notes from "./text/notes";
import * as now from "./text/now";
import * as opl from "./text/opl";
import * as orm from "./text/orm";
import * as part from "./text/part";
import * as past from "./text/past";
import * as pay from "./text/pay";
import * as pgm from "./text/pgm";
import * as phase from "./text/phase";
import * as photos from "./text/photos";
import * as plate from "./text/plate";
import * as pm from "./text/pm";
import * as pol from "./text/pol";
import * as pr from "./text/pr";
import * as preg from "./text/preg";
import * as pro from "./text/pro";
import * as prog from "./text/prog";
import * as progress from "./text/progress";
import * as prt from "./text/prt";
import * as pub from "./text/pub";
import * as push from "./text/push";
import * as pw from "./text/pw";
import * as quest from "./text/quest";
import * as quote from "./text/quote";
import * as rarity from "./text/rarity";
import * as recap from "./text/recap";
import * as recovery from "./text/recovery";
import * as remix from "./text/remix";
import * as rev from "./text/rev";
import * as rhp from "./text/rhp";
import * as rl from "./text/rl";
import * as rmd from "./text/rmd";
import * as rt from "./text/rt";
import * as save from "./text/save";
import * as sband from "./text/sband";
import * as sea from "./text/sea";
import * as settings from "./text/settings";
import * as setup from "./text/setup";
import * as share from "./text/share";
import * as sig from "./text/sig";
import * as skin from "./text/skin";
import * as social from "./text/social";
import * as ssn from "./text/ssn";
import * as stats from "./text/stats";
import * as str from "./text/str";
import * as tab from "./text/tab";
import * as td from "./text/td";
import * as tdee from "./text/tdee";
import * as team from "./text/team";
import * as tempo from "./text/tempo";
import * as theme from "./text/theme";
import * as tier from "./text/tier";
import * as time from "./text/time";
import * as timer from "./text/timer";
import * as today from "./text/today";
import * as ton from "./text/ton";
import * as tools from "./text/tools";
import * as train from "./text/train";
import * as trl from "./text/trl";
import * as trn from "./text/trn";
import * as twin from "./text/twin";
import * as units from "./text/units";
import * as unl from "./text/unl";
import * as variety from "./text/variety";
import * as vc from "./text/vc";
import * as vl from "./text/vl";
import * as warm from "./text/warm";
import * as wcarry from "./text/wcarry";
import * as wdg from "./text/wdg";
import * as why from "./text/why";
import * as wk from "./text/wk";
import * as wn from "./text/wn";
import * as workout from "./text/workout";
import * as x from "./text/x";
import * as ych from "./text/ych";

export const de: Partial<Record<MessageKey, Message>> = {
  ...a11y.de,
  ...account.de,
  ...ach.de,
  ...activity.de,
  ...advice.de,
  ...appearance.de,
  ...awards.de,
  ...band.de,
  ...bk.de,
  ...block.de,
  ...bmi.de,
  ...body.de,
  ...buddy.de,
  ...crew.de,
  ...fv.de,
  ...mt.de,
  ...buy.de,
  ...cal.de,
  ...calc.de,
  ...card.de,
  ...callText.de,
  ...gen.de,
  ...category.de,
  ...cause.de,
  ...chat.de,
  ...chk.de,
  ...coach.de,
  ...cmty.de,
  ...conn.de,
  ...cos.de,
  ...count.de,
  ...cpl.de,
  ...creator.de,
  ...cycle.de,
  ...preg.de,
  ...dash.de,
  ...delight.de,
  ...demo.de,
  ...done.de,
  ...dots.de,
  ...equipment.de,
  ...ex.de,
  ...exp.de,
  ...explain.de,
  ...extra.de,
  ...fb.de,
  ...ff.de,
  ...fit.de,
  ...fix.de,
  ...fmt.de,
  ...food.de,
  ...fs.de,
  ...ft.de,
  ...friends.de,
  ...game.de,
  ...ghost.de,
  ...gl.de,
  ...gloss.de,
  ...goal.de,
  ...gp.de,
  ...gym.de,
  ...hb.de,
  ...ewb.de,
  ...pw.de,
  ...hr.de,
  ...imp.de,
  ...info.de,
  ...inj.de,
  ...ins.de,
  ...keys.de,
  ...lab.de,
  ...league.de,
  ...link.de,
  ...lsc.de,
  ...lvl.de,
  ...map.de,
  ...mom.de,
  ...c30.de,
  ...dlf.de,
  ...dlp.de,
  ...dls.de,
  ...dlt.de,
  ...month.de,
  ...msg.de,
  ...msgKind.de,
  ...mst.de,
  ...muscle.de,
  ...nav.de,
  ...note.de,
  ...notes.de,
  ...now.de,
  ...orm.de,
  ...opl.de,
  ...part.de,
  ...past.de,
  ...cpg.de,
  ...rl.de,
  ...pay.de,
  ...pgm.de,
  ...photos.de,
  ...plate.de,
  ...pm.de,
  ...pol.de,
  ...pr.de,
  ...pro.de,
  ...prt.de,
  ...prog.de,
  ...progress.de,
  ...pub.de,
  ...push.de,
  ...quest.de,
  ...quote.de,
  ...rarity.de,
  ...forged.de,
  ...ych.de,
  ...recap.de,
  ...recovery.de,
  ...remix.de,
  ...rev.de,
  ...rmd.de,
  ...rhp.de,
  ...rt.de,
  ...save.de,
  ...sband.de,
  ...sea.de,
  ...ssn.de,
  ...settings.de,
  ...setup.de,
  ...share.de,
  ...sig.de,
  ...skin.de,
  ...social.de,
  ...str.de,
  ...stats.de,
  ...tab.de,
  ...td.de,
  ...phase.de,
  ...tempo.de,
  ...timer.de,
  ...tdee.de,
  ...theme.de,
  ...team.de,
  ...tier.de,
  ...time.de,
  ...today.de,
  ...ton.de,
  ...egg.de,
  ...unl.de,
  ...wn.de,
  ...hx.de,
  ...lift.de,
  ...tools.de,
  ...train.de,
  ...trl.de,
  ...trn.de,
  ...twin.de,
  ...units.de,
  ...variety.de,
  ...vc.de,
  ...vl.de,
  ...wcarry.de,
  ...warm.de,
  ...wdg.de,
  ...why.de,
  ...wk.de,
  ...workout.de,
  ...x.de,
};
