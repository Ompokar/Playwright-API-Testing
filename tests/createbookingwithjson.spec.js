import { test, expect } from "@playwright/test"
import fs from "fs"

test("Create booking with json file", async function ({ request }) {

    const file = fs.readFileSync("./testdata/booking.json")

    const booking = JSON.parse(file)

    const response = await request.post("https://restful-booker.herokuapp.com/booking",
        {
            headers: { "Content-Type": "application/json" },

            data: booking

        })

    const responseJson = await response.json()

    console.log(responseJson);



})