import { test, expect } from "@playwright/test"

test("PUT and PATCH dynamic example with Full Logging", async function ({ request }) {

    // --- 1. Generate Token (Dynamic) ---
    const authdata = {
        "username": "admin",
        "password": "password123"
    }

    const response = await request.post("https://restful-booker.herokuapp.com/auth", {
        headers: { "Content-Type": "application/json" },
        data: authdata
    })

    const authtoken = (await response.json()).token
    console.log("Token is " + authtoken);


    // --- 2. Create New Booking (This is your "Before PUT" data) ---
    const newbookingdata = {
        "firstname": "Om",
        "lastname": "Pokar",
        "totalprice": 1212,
        "depositpaid": false,
        "bookingdates": { "checkin": "2018-01-01", "checkout": "2019-01-01" },
        "additionalneeds": "Breakfast" 
    }

    const newbookingresponse = await request.post("https://restful-booker.herokuapp.com/booking", {
        headers: { "Content-Type": "application/json" },
        data: newbookingdata
    })

    const newbookingresponsejson = await newbookingresponse.json()
    const bookingID = newbookingresponsejson.bookingid

    // LOGGING: BEFORE PUT
    console.log("\n------ BEFORE PUT (Original Data) ------");
    console.log(newbookingresponsejson); 
    console.log("----------------------------------------\n");


    // --- 3. Update Booking (PUT) ---
    const updatedbookingdata = {
        "firstname": "Om",
        "lastname": "Pokar",
        "totalprice": 1212, 
        "depositpaid": true,
        "bookingdates": { "checkin": "2018-01-01", "checkout": "2019-01-01" },
        "additionalneeds": "Breakfast"
    }

    const updatedresponse = await request.put("https://restful-booker.herokuapp.com/booking/" + bookingID, {
        headers: {
            "Content-Type": "application/json",
            "Accept": "application/json",
            "Cookie": "token=" + authtoken
        },
        data: updatedbookingdata
    })

    const updatedresponsejson = await updatedresponse.json()

    // LOGGING: AFTER PUT
    console.log("------ AFTER PUT (Full Update) ------");
    console.log(updatedresponsejson);
    console.log("-------------------------------------\n");

    // Dynamic Verification
    expect(updatedresponsejson.totalprice).toBe(updatedbookingdata.totalprice);


    // --- 4. Partial Update (PATCH) ---
    const patchString = "Late Checkout"; 
    const patchData = {
        "additionalneeds": patchString
    }

    const patchResponse = await request.patch("https://restful-booker.herokuapp.com/booking/" + bookingID, {
        headers: {
            "Content-Type": "application/json",
            "Cookie": "token=" + authtoken
        },
        data: patchData
    })

    const patchResponseJson = await patchResponse.json();

    // LOGGING: AFTER PATCH
    console.log("------ AFTER PATCH (Partial Update) ------");
    console.log(patchResponseJson);
    console.log("------------------------------------------\n");

    // Dynamic Verification
    expect(patchResponseJson.additionalneeds).toBe(patchString);

    //  Capture the specific values
    const beforePrice = newbookingresponsejson.booking.totalprice; // 1212
    const afterPrice = updatedresponsejson.totalprice;             // 111

    //  Log "Before" and "After"
    console.log("Before Price: " + beforePrice);
    console.log("After Price: " + afterPrice);

    //  Conditional Log (If price changed)
    if (beforePrice !== afterPrice) {
        console.log("Price Changed...!!");
    } else {
        console.log("Price did not change.");
    }

    //  Verification (The expect line)
    expect(updatedresponsejson.totalprice).toBe(updatedbookingdata.totalprice);

})