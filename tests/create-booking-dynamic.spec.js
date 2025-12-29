import { test, expect } from "@playwright/test";
import { faker } from "@faker-js/faker"; // Import the library

test("Create Booking with Dynamic Random Data", async ({ request }) => {

    // --- 1. Generate Random Data ---
    const randomFirstName = faker.person.firstName();
    const randomLastName = faker.person.lastName();
    const randomPrice = faker.number.int({ min: 100, max: 1000 }); // Random price between 100 and 1000
    const randomNeeds = faker.word.adjective(); // Random word like "Happy", "Fast", etc.

    console.log(`Generated Data -> Name: ${randomFirstName} ${randomLastName} | Price: ${randomPrice}`);

    // --- 2. Create the Payload Object ---
    const dynamicPayload = {
        "firstname": randomFirstName,
        "lastname": randomLastName,
        "totalprice": randomPrice,
        "depositpaid": true,
        "bookingdates": {
            "checkin": "2024-01-01",
            "checkout": "2024-02-01"
        },
        "additionalneeds": randomNeeds
    };

    // --- 3. Send Request ---
    const response = await request.post("https://restful-booker.herokuapp.com/booking", {
        headers: { "Content-Type": "application/json" },
        data: dynamicPayload
    });

    // --- 4. Validate ---

    const responseBody = await response.json();
    console.log(responseBody);

    expect(response.status()).toBe(200);

    // Verify the server received EXACTLY what we generated
    expect(responseBody.booking.firstname).toBe(randomFirstName);
    expect(responseBody.booking.lastname).toBe(randomLastName);
    expect(responseBody.booking.totalprice).toBe(randomPrice);
    expect(responseBody.booking.additionalneeds).toBe(randomNeeds);
});