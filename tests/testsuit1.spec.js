import { test, expect } from "@playwright/test";
import { faker } from "@faker-js/faker";

// 1. Define variables at the top level so all tests can share them
let token;
let bookingId;
let dynamicFirstName;
let dynamicLastName;

test.describe("Booking Management API Suite", () => {

    test.describe.configure({ mode: 'serial' });

    // --- HOOK: Run ONCE before tests start ---
    test.beforeAll(async ({ request }) => {
        console.log(">>> SETUP: Generating Auth Token...");
        const response = await request.post("https://restful-booker.herokuapp.com/auth", {
            data: { "username": "admin", "password": "password123" }
        });
        token = (await response.json()).token;
        console.log(">>> Token Generated: " + token);
    });

    // --- TEST 1: Create a Booking ---
    test("Create a new booking", async ({ request }) => {
        dynamicFirstName = faker.person.firstName();
        dynamicLastName = faker.person.lastName();
        const price = faker.number.int({ min: 100, max: 500 });

        const response = await request.post("https://restful-booker.herokuapp.com/booking", {
            headers: { "Content-Type": "application/json" },
            data: {
                "firstname": dynamicFirstName,
                "lastname": dynamicLastName,
                "totalprice": price,
                "depositpaid": true,
                "bookingdates": { "checkin": "2024-01-01", "checkout": "2024-02-01" },
                "additionalneeds": "Initial"
            }
        });

        const json = await response.json();
        bookingId = json.bookingid; // SAVE ID for the next test

        console.log(`Booking Created with ID: ${bookingId}`);
        expect(response.status()).toBe(200);
        expect(json.booking.firstname).toBe(dynamicFirstName);
    });

    // --- TEST 2: Update the Booking (Uses ID from Test 1) ---
    test("Update the created booking", async ({ request }) => {
        console.log(`Updating Booking ID: ${bookingId}`);

        const response = await request.patch(`https://restful-booker.herokuapp.com/booking/${bookingId}`, {
            headers: {
                "Content-Type": "application/json",
                "Cookie": `token=${token}` // Uses Token from beforeAll
            },
            data: {
                "firstname": dynamicFirstName + " (Updated)", // Appending string
                "additionalneeds": "Updated via Patch"
            }
        });

        expect(response.status()).toBe(200);
        const json = await response.json();
        expect(json.firstname).toContain("(Updated)");
    });

    // --- HOOK: Run ONCE after tests finish ---
    test.afterAll(async ({ request }) => {
        console.log(">>> TEARDOWN: Cleaning up data...");
        if (bookingId) {
            const response = await request.delete(`https://restful-booker.herokuapp.com/booking/${bookingId}`, {
                headers: { "Cookie": `token=${token}` }
            });
            console.log("Delete Status: " + response.status());
            expect(response.status()).toBe(201);
        }
    });

});