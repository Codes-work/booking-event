export default function validateTicketCount(ticketCount:number,availableSeats:number){
    if(ticketCount < 1){
        throw new Error("tickets count must be a whole number of at least 1")
    }
    if(!Number.isInteger(ticketCount)){
        throw new Error("tickets count must be a whole number of at least 1")
    }
}