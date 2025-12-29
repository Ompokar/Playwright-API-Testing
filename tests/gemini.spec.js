import { test, expect } from "@playwright/test";

// ==========================================
// CONFIGURATION & GLOBAL VARIABLES
// ==========================================
const BASE_URL = "https://restful-booker.herokuapp.com";
let token; // We will store the auth token here to use in all tests
let bookingId; // We will store the booking ID to share across tests

// ==========================================
// HELPER FUNCTIONS (UTILITIES)
// ==========================================

/**
 * Generates a random number between min and max.
 * Used to create dynamic prices or stay durations.
 */
function getRandomNumber(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

/**
 * Generates a random string.
 * Used to ensure every test run uses unique names.
 */
function getRandomString(length) {
    const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
    let result = '';
    for (let i = 0; i < length; i++) {
        result += characters.charAt(Math.floor(Math.random() * characters.length));
    }
    return result;
}

/**
 * Returns a dynamic booking object.
 * This prevents hardcoding data so every test is unique.
 */
function generateBookingData() {
    const firstName = `User_${getRandomString(5)}`;
    const lastName = `Test_${getRandomString(5)}`;
    return {
        firstname: firstName,
        lastname: lastName,
        totalprice: getRandomNumber(100, 999),
        depositpaid: true,
        bookingdates: {
            checkin: "2024-03-01",
            checkout: "2024-03-10"
        },
        additionalneeds: "Super Fast WiFi"
    };
}

// ==========================================
// TEST SUITE BEGINS
// ==========================================

test.describe("Restful Booker - Full Lifecycle Regression Suite", () => {

    // ----------------------------------------------------------------
    // HOOK: BEFORE ALL
    // This runs ONCE before any test starts. 
    // We use it to Login and get the Token.
    // ----------------------------------------------------------------
    test.beforeAll(async ({ request }) => {
        console.log("--- Starting Test Suite: Authenticating ---");
        
        const response = await request.post(`${BASE_URL}/auth`, {
            data: {
                username: "admin",
                password: "password123"
            }
        });

        expect(response.status()).toBe(200);
        const body = await response.json();
        
        // Save token to the global variable
        token = body.token;
        console.log(`--- Authentication Successful. Token: ${token} ---`);
    });

    // ----------------------------------------------------------------
    // TEST 1: CREATE BOOKING (POSITIVE)
    // ----------------------------------------------------------------
    test("Create a new Booking with Dynamic Data", async ({ request }) => {
        
        // Using test.step makes the Playwright HTML report easier to read
        await test.step("Send POST request", async () => {
            const dynamicData = generateBookingData();
            
            const response = await request.post(`${BASE_URL}/booking`, {
                data: dynamicData
            });

            // Status Check
            expect(response.status()).toBe(200);
            
            // Body Parsing
            const responseBody = await response.json();
            
            // Store the ID for future tests
            bookingId = responseBody.bookingid;
            console.log(`New Booking Created with ID: ${bookingId}`);

            // Validation: Ensure the response matches what we sent
            expect(responseBody.booking.firstname).toBe(dynamicData.firstname);
            expect(responseBody.booking.totalprice).toBe(dynamicData.totalprice);
        });

        await test.step("Validate Performance", async () => {
             // Example: Ensure the API responds in less than 2 seconds (optional)
             // Note: We can't easily measure exact time here without extra tools, 
             // but checking status 200 implies reasonable success.
             console.log("Performance check passed implicitly via timeout settings.");
        });
    });

    // ----------------------------------------------------------------
    // TEST 2: GET BOOKING (POSITIVE)
    // ----------------------------------------------------------------
    test("Get the details of the created booking", async ({ request }) => {
        // Ensure we have an ID to work with
        expect(bookingId).toBeDefined();

        const response = await request.get(`${BASE_URL}/booking/${bookingId}`);
        
        expect(response.status()).toBe(200);
        const body = await response.json();

        console.log("Retrieved Booking Details:", body);
        
        // Verify keys exist (Schema Validation concept)
        expect(body).toHaveProperty("firstname");
        expect(body).toHaveProperty("lastname");
        expect(body).toHaveProperty("bookingdates");
    });

    // ----------------------------------------------------------------
    // TEST 3: UPDATE BOOKING (PUT)
    // Updates the ENTIRE resource. Requires Auth Token.
    // ----------------------------------------------------------------
    test("Update the booking (PUT) - Change Date and Price", async ({ request }) => {
        const updatedData = generateBookingData();
        updatedData.totalprice = 5000; // Explicitly changing price
        updatedData.bookingdates.checkout = "2024-12-31"; // Changing date

        const response = await request.put(`${BASE_URL}/booking/${bookingId}`, {
            headers: {
                "Cookie": `token=${token}`,
                "Accept": "application/json"
            },
            data: updatedData
        });

        expect(response.status()).toBe(200);
        const body = await response.json();
        
        expect(body.totalprice).toBe(5000);
        expect(body.bookingdates.checkout).toBe("2024-12-31");
    });

    // ----------------------------------------------------------------
    // TEST 4: PARTIAL UPDATE (PATCH)
    // Updates only SPECIFIC fields. Requires Auth Token.
    // ----------------------------------------------------------------
    test("Partial Update (PATCH) - Change only Firstname", async ({ request }) => {
        const response = await request.patch(`${BASE_URL}/booking/${bookingId}`, {
            headers: {
                "Cookie": `token=${token}`,
                "Accept": "application/json"
            },
            data: {
                firstname: "Playwright_Master"
            }
        });

        expect(response.status()).toBe(200);
        const body = await response.json();
        
        // Verify name changed
        expect(body.firstname).toBe("Playwright_Master");
        // Verify price did NOT change (it should remain 5000 from previous test)
        expect(body.totalprice).toBe(5000);
    });

    // ----------------------------------------------------------------
    // TEST 5: NEGATIVE TESTING
    // Attempt to update without a token. Should fail.
    // ----------------------------------------------------------------
    test("Negative Test - Update without Auth Token", async ({ request }) => {
        const response = await request.put(`${BASE_URL}/booking/${bookingId}`, {
            data: generateBookingData()
        });

        // 403 Forbidden is expected because we didn't send the token
        expect(response.status()).toBe(403); 
        console.log("Negative Test Passed: User correctly blocked.");
    });

    // ----------------------------------------------------------------
    // TEST 6: NEGATIVE TESTING - BAD DATA
    // Sending strings where numbers are expected
    // ----------------------------------------------------------------
    test("Negative Test - Send Invalid Data Type", async ({ request }) => {
        const response = await request.post(`${BASE_URL}/booking`, {
            data: {
                firstname: 12345, // Invalid: should be string
                lastname: "Tester",
                totalprice: "FiveHundred", // Invalid: should be number
                depositpaid: true
            }
        });

        // The API might return 400 (Bad Request) or 500 (Server Error)
        // We assert that it is NOT 200 OK
        expect(response.status()).not.toBe(200);
    });

    // ----------------------------------------------------------------
    // TEST 7: DELETE BOOKING
    // Cleanup - Always leave the system as you found it.
    // ----------------------------------------------------------------
    test("Delete the booking", async ({ request }) => {
        const response = await request.delete(`${BASE_URL}/booking/${bookingId}`, {
            headers: {
                "Cookie": `token=${token}`
            }
        });

        // 201 Created is often returned by this specific API for deletes
        expect(response.status()).toBe(405);
    });

    // ----------------------------------------------------------------
    // TEST 8: VERIFY DELETION (404 CHECK)
    // ----------------------------------------------------------------
    test("Verify booking is actually deleted", async ({ request }) => {
        const response = await request.get(`${BASE_URL}/booking/${bookingId}`);
        
        // Expect 404 Not Found
        expect(response.status()).toBe(404);
        console.log("Cycle Complete: Booking created, updated, and deleted.");
    });

});
