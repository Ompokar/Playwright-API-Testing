import {test, expect} from "@playwright/test"

test.skip("check api health",async function ({request})
{
    //test.setTimeout(0)

    while(true)
    {
        const start=Date.now()

        const response=await request.get("https://restful-booker.herokuapp.com/ping")

        const end=Date.now()

        const duration=end-start

        console.log(`Total duration of the response in${duration}`);

        if(duration>2000)
        {
            throw new Error(`API repsonse is slow ${duration}`);
        }

        else
        {
            console.log(`Total duration of the response is ${duration}`);
        }

        const status=response.status()
    
        console.log(`Response Code From API IS ${status}`);

        expect(status).toBe(201);
    }

})


test("Check API Health and Performance", async ({ request }) => {
    
    // 1. Capture Start Time
    const start = Date.now();

    // 2. Hit the Endpoint
    const response = await request.get("https://restful-booker.herokuapp.com/ping");

    // 3. Capture End Time & Calculate Duration
    const end = Date.now();
    const duration = end - start;

    console.log(`Response Code: ${response.status()}`);
    console.log(`Total duration: ${duration} ms`);

    // 4. Validate Status (Health Check)
    expect(response.status(), "API is down!").toBe(201);

    // 5. Validate Performance (Speed Check)
    // Instead of if/throw, we use expect.toBeLessThan
    expect(duration, `API is too slow! Took ${duration}ms`).toBeLessThan(2000);
});