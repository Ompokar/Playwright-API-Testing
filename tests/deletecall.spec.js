import { test, expect } from "@playwright/test";

test("Delete Booking Example", async ({ request }) => {

    // --- 1. Get Token ---
    const response = await request.post("https://restful-booker.herokuapp.com/auth", {
        data: { "username": "admin", "password": "password123" }
    });
    const token = (await response.json()).token;
    console.log("Token: " + token);

    // --- 2. Create Booking (To get an ID to delete) ---
    const createResp = await request.post("https://restful-booker.herokuapp.com/booking", {
        headers: { "Content-Type": "application/json" },
        data: {
            "firstname": "Om",
            "lastname": "Pokar",
            "totalprice": 111,
            "depositpaid": true,
            "additionalneeds": "DeleteMe",
            "bookingdates": { 
                                 "checkin": "2024-01-01",
                                 "checkout": "2024-02-01"
                            }
        }
    });
    const bookingId = (await createResp.json()).bookingid;
    console.log("Created Booking ID to delete: " + bookingId);

    // --- 3. DELETE Request ---
    const deleteResp = await request.delete("https://restful-booker.herokuapp.com/booking/" + bookingId, {
        headers: {
            "Content-Type": "application/json",
            "Cookie": "token=" + token // Auth is required to delete
        }
    });

    // --- 4. Validate Delete Status ---
    // restful-booker returns '201 Created' for a successful delete
    console.log("Delete Status: " + deleteResp.status());
    expect(deleteResp.status()).toBe(201); 

    // --- 5. Verify it is actually gone (Double Check) ---
    // If we try to GET that ID now, it should return 404 Not Found
    const getResp = await request.get("https://restful-booker.herokuapp.com/booking/" + bookingId);
    console.log("GET Status after delete: " + getResp.status());
    expect(getResp.status()).toBe(404);
});