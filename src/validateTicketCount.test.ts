import validateTicketCount from './validateTicketCount.js';
test('should throw error when ticket count is 0', () => {
        expect(() => validateTicketCount(0, 4)).toThrow("tickets count must be a whole number of at least 1");
    });