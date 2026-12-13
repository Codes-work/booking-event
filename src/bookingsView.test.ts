import { registerAndLogin,eventData } from "./testHelpers.js";
import { createApp } from "./app.js";
import { createDb } from "./db.js";
import  request  from "supertest";

test('should return 401 when requesting bookings without token',async()=>{
    const db = createDb(':memory:');
    const app = createApp(db);
    const res = await request(app).get('/api/bookings/me');
    expect(res.status).toBe(401);
    expect(res.body.error).toBe("authentication required")
});
test('should return only bookings belonging to the authenticated user',async()=>{
    const db = createDb(':memory:');
    const app = createApp(db);

    const token1 = await registerAndLogin(app, db, {email: 'user1@example.com'});
    const token2 = await registerAndLogin(app, db, {email: 'user2@example.com'});

    const event1 = eventData(app, db);
    const event2 = eventData(app, db,{code:'EVENT002'});

    const booking1 = await request(app)
            .post(`/api/events/${event1.id}/book`)
            .set('Authorization', `Bearer ${token1}`)
            .send({ tickets: 2 });

    expect(booking1.status).toBe(201);

    const booking2 = await request(app)
            .post(`/api/events/${event2.id}/book`)
            .set('Authorization', `Bearer ${token2}`)
            .send({ tickets: 1 });

    expect(booking2.status).toBe(201);
    const user1Bookings = await request(app)
            .get('/api/bookings/me')
            .set('Authorization', `Bearer ${token1}`);
    expect(user1Bookings.status).toBe(200);
    expect(user1Bookings.body.bookings[0].id).toBe(booking1.body.bookingId);  
    expect(user1Bookings.body.bookings[0].event_id).toBe(event1.id);
    expect(user1Bookings.body.bookings[0].event_name).toBe(event1.name);
    expect(user1Bookings.body.bookings[0].date_time).toBe(event1.date_time);
    
    const user2Bookings = await request(app)
            .get('/api/bookings/me')
            .set('Authorization', `Bearer ${token2}`);
    expect(user2Bookings.status).toBe(200);
    expect(user2Bookings.body.bookings[0].id).toBe(booking2.body.bookingId);
    expect(user2Bookings.body.bookings[0].event_id).toBe(event2.id);
    expect(user2Bookings.body.bookings[0].event_name).toBe(event2.name);
    expect(user2Bookings.body.bookings[0].date_time).toBe(event2.date_time);
})
