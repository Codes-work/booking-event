import { registerAndLogin,eventData } from "./testHelpers.js";
import { createApp } from "./app.js";
import { createDb } from "./db.js";
import  request  from "supertest";

test.each([
    ['number 0',0,'tickets count must be a whole number of at least 1'],
    ['with decimal number', 1.5,'tickets count must be a whole number of at least 1'],
    ['number more than available',10000,'not enough seats available'],
])
('should return 400 for ticket %s',async(_label,tickets,expectedError)=>{
    const db = createDb(':memory:')
    const app = createApp(db)
    const userToken = await registerAndLogin(app, db, { email: 'user@example.com' });
    const event = eventData(app,db)
    const res = await request(app)
        .post(`/api/events/${event.id}/book`)
        .set('Authorization',`Bearer ${userToken}`)
        .send({tickets})
    expect(res.status).toBe(400)
    expect(res.body.error).toBe(expectedError) 
    
    const updatedEvent = db.prepare(
        'SELECT * FROM events WHERE id = ?'
    ).get(event.id) as any;
    expect(updatedEvent.seats_available).toBe(event.seats_available);
})
test('should return 401 for no token',async()=>{
    const db = createDb(':memory:')
    const app = createApp(db)
    const event = eventData(app,db)
    const tickets = 2
    const res = await request(app)
        .post(`/api/events/${event.id}/book`)
        .send({tickets})
    expect(res.status).toBe(401)
    expect(res.body.error).toBe("authentication required")    
})      
test('should return 404 for unknown event id',async()=>{
    const db = createDb(':memory:')
    const app = createApp(db)
    const tickets = 2
    const userToken = await registerAndLogin(app, db, { email: 'user@example.com' });
    const res = await request(app)
        .post(`/api/events/12345/book`)
        .set('Authorization',`Bearer ${userToken}`)
        .send({tickets})
    expect(res.status).toBe(404)
    expect(res.body.error).toBe("event not found")    
})   
test('should return 201 for booking Exactly all remaining seats',async()=>{
    const db = createDb(':memory:')
    const app = createApp(db)
    const event = eventData(app,db)
    const tickets = event.seats_available
    const userToken = await registerAndLogin(app, db, { email: 'user@example.com' });
    const res = await request(app)
        .post(`/api/events/${event.id}/book`)
        .set('Authorization',`Bearer ${userToken}`)
        .send({tickets})
    expect(res.status).toBe(201)

    const updatedEvent = db.prepare(
        'SELECT * FROM events WHERE id = ?'
    ).get(event.id) as any;
    expect(updatedEvent.seats_available).toBe(0)    
})
test('should return 201 for booking Success',async()=>{
    const db = createDb(':memory:')
    const app = createApp(db)
    const event = eventData(app,db)
    const tickets = 2
    const userToken = await registerAndLogin(app, db, { email: 'user@example.com' });
    const res = await request(app)
        .post(`/api/events/${event.id}/book`)
        .set('Authorization',`Bearer ${userToken}`)
        .send({tickets})

    expect(res.status).toBe(201);
     const updatedEvent = db.prepare(
        'SELECT * FROM events WHERE id = ?'
    ).get(event.id) as any;

    expect(updatedEvent.seats_available).toBe(
        event.seats_available - tickets
    );
    const user = db.prepare(
        'SELECT * FROM users WHERE email = ?'
    ).get('user@example.com') as any;

    const booking = db.prepare(
        'SELECT * FROM bookings WHERE event_id = ? AND user_id = ?'
    ).get(event.id, user.id) as any;
    expect(res.status).toBe(201)
    expect(booking.user_id).toBe(user.id);
    expect(booking.event_id).toBe(event.id);
    expect(booking.tickets).toBe(tickets);
    expect(booking.total_price).toBe(event.price * tickets);
    expect(booking.status).toBe('confirmed');
    expect(Number.isNaN(Date.parse(booking.booked_at))).toBe(false);
})
test('should return 400 when booking a past event and seats remain unchanged', async () => {
    const db = createDb(':memory:');
    const app = createApp(db);
    const event = eventData(app, db, {
        date_time: '2026-01-01T10:00:00.000Z'
    });
    const tickets = 2;
    const userToken = await registerAndLogin(app, db, {
        email: 'user@example.com'
    });
    const res = await request(app)
        .post(`/api/events/${event.id}/book`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ tickets });
        
    expect(res.status).toBe(400);
    expect(res.body.error).toBe('cannot book a past event');

    const updatedEvent = db.prepare(
        'SELECT * FROM events WHERE id = ?'
    ).get(event.id) as any;
    expect(updatedEvent.seats_available).toBe(event.seats_available);
});