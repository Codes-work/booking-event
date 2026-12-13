import { registerAndLogin,eventData } from "./testHelpers.js";
import { createApp } from "./app.js";
import { createDb } from "./db.js";
import  request  from "supertest";

test('should return 401 without token', async () => {
    const db = createDb(':memory:');
    const app = createApp(db);
    const res = await request(app)
        .post('/api/bookings/1/cancel');
    expect(res.status).toBe(401);
});

test('should return 404 for unknown booking ID',async()=>{
    const db = createDb(':memory:');
    const app = createApp(db);

    const token = await registerAndLogin(app, db);
    const res = await request(app)
        .post('/api/bookings/12345/cancel')
        .set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(404);
    expect(res.body.error).toBe('booking not found');    
})

test('owner cancels booking and seats are restored',async()=>{
    const db = createDb(':memory:');
    const app = createApp(db);

    const token = await registerAndLogin(app, db);
    const event = eventData(app, db);
    const tickets = 2;
    const bookingRes = await request(app)
        .post(`/api/events/${event.id}/book`)
        .set('Authorization', `Bearer ${token}`)
        .send({ tickets });
    expect(bookingRes.status).toBe(201);
    
    const bookingId = bookingRes.body.bookingId;

    const res = await  request(app)
        .post(`/api/bookings/${bookingId}/cancel`)
        .set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    
    const booking = db.prepare(`
        SELECT * FROM bookings WHERE id = ?
    `).get(bookingId) as any;

    const updatedEvent = db.prepare(`
        SELECT * FROM events WHERE id = ?
    `).get(event.id) as any;

    expect(booking.status).toBe('cancelled');
    expect(updatedEvent.seats_available).toBe(event.seats_available);
})
test('should not restore seats twice when cancelling twice',async()=>{
    const db = createDb(':memory:');
    const app = createApp(db);

    const token = await registerAndLogin(app, db);
    const event = eventData(app, db);

    const bookingRes = await request(app)
        .post(`/api/events/${event.id}/book`)
        .set('Authorization', `Bearer ${token}`)
        .send({ tickets: 2 });
    const bookingId = bookingRes.body.bookingId;

    const firstCancel = await request(app)
        .post(`/api/bookings/${bookingId}/cancel`)
        .set('Authorization', `Bearer ${token}`);

    expect(firstCancel.status).toBe(200);

    const secondCancel = await request(app)
        .post(`/api/bookings/${bookingId}/cancel`)
        .set('Authorization', `Bearer ${token}`);
    expect(secondCancel.status).toBe(409);

    const updatedEvent = db.prepare(`
            SELECT * FROM events WHERE id = ?
    `).get(event.id) as any;
    expect(updatedEvent.seats_available).toBe(event.seats_available);
})
test('another user cannot cancel the booking',async()=>{
    const db = createDb(':memory:');
    const app = createApp(db);
    const ownerToken = await registerAndLogin(app, db, {email: 'owner@example.com'});
    const otherToken = await registerAndLogin(app, db, {email: 'other@example.com'});

    const event = eventData(app, db);
    const bookingRes = await request(app)
        .post(`/api/events/${event.id}/book`)
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({ tickets: 2 });

    const bookingId = bookingRes.body.bookingId;
    const res = await request(app)
            .post(`/api/bookings/${bookingId}/cancel`)
            .set('Authorization', `Bearer ${otherToken}`);
    expect(res.status).toBe(403);
    const booking = db.prepare(`
            SELECT * FROM bookings WHERE id = ?
        `).get(bookingId) as any;
    const updatedEvent = db.prepare(`
            SELECT * FROM events WHERE id = ?
        `).get(event.id) as any;
    expect(booking.status).toBe('confirmed');
    expect(updatedEvent.seats_available).toBe(event.seats_available - 2)                
})
test('cannot cancel booking after event has started', async () => {
    const db = createDb(':memory:');
    const app = createApp(db);

    const token = await registerAndLogin(app, db);
    const event = eventData(app, db);
    const bookingRes = await request(app)
        .post(`/api/events/${event.id}/book`)
        .set('Authorization', `Bearer ${token}`)
        .send({ tickets: 2 });

    expect(bookingRes.status).toBe(201);

    const bookingId = bookingRes.body.bookingId;
    db.prepare(`
        UPDATE events
        SET date_time = ?
        WHERE id = ?
    `).run('2026-01-01T10:00:00.000Z', event.id);

    const res = await request(app)
        .post(`/api/bookings/${bookingId}/cancel`)
        .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(400);

    const booking = db.prepare(`
        SELECT * FROM bookings WHERE id = ?
    `).get(bookingId) as any;

    const updatedEvent = db.prepare(`
        SELECT * FROM events WHERE id = ?
    `).get(event.id) as any;

    expect(booking.status).toBe('confirmed');
    expect(updatedEvent.seats_available).toBe(event.seats_available - 2);
});