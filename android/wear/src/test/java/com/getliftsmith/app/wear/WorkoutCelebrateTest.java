package com.getliftsmith.app.wear;

import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertNotNull;
import static org.junit.Assert.assertNull;
import org.junit.After;
import org.junit.Test;

public class WorkoutCelebrateTest {

    @After
    public void tearDown() {
        WorkoutCelebrate.reset();
    }

    @Test
    public void momentFromPhoneJson() {
        WorkoutCelebrate.Moment m = WorkoutCelebrate.Moment.parse(
            "{\"id\":\"set-1\",\"t\":\"New best\",\"l\":[\"Bench press\",\"100 kg × 5\"]}"
        );
        assertNotNull(m);
        assertEquals("set-1", m.id);
        assertEquals("New best", m.title);
        assertEquals("Bench press", m.line1);
        assertEquals("100 kg × 5", m.line2);
    }

    @Test
    public void junkMomentIsNull() {
        assertNull(WorkoutCelebrate.Moment.parse((String) null));
        assertNull(WorkoutCelebrate.Moment.parse("{\"t\":\"No id\"}"));
    }

    @Test
    public void longLinesAreCut() {
        String longLine = "x".repeat(WorkoutCelebrate.MOMENT_CHARS + 20);
        WorkoutCelebrate.Moment m = WorkoutCelebrate.Moment.parse("{\"id\":\"a\",\"t\":\"" + longLine + "\",\"l\":[]}");
        assertNotNull(m);
        assertEquals(WorkoutCelebrate.MOMENT_CHARS, m.title.length());
    }
}