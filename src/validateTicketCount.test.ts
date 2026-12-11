import validateTicketCount from './validateTicketCount.js';
test('should throw error when ticket count is 0', () => {
        expect(() => validateTicketCount(0, 4)).toThrow("tickets count must be a whole number of at least 1");
    });
test('should throw error when ticket count is not a whole number',()=>{
    expect(()=> validateTicketCount(1.5, 4)).toThrow("tickets count must be a whole number of at least 1")
});
test('should throw error when ticket count exceeds available seats',()=>{
    expect(()=> validateTicketCount(5,4)).toThrow("not enough seats available")
});
test('should not throw error when ticket count is equal to the available seats',()=>{
    expect(()=> validateTicketCount(4,4)).not.toThrow()
});
