export default function validateTicketCount(ticketCount:number,availableSeats:number){
    if(!Number.isInteger(ticketCount) || ticketCount < 1){
        throw new Error("tickets count must be a whole number of at least 1")
    }
    if(ticketCount > availableSeats){
        throw new Error("not enough seats available")
    }
}