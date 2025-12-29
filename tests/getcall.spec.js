import { test, expect } from "@playwright/test"
import { isAsyncFunction } from "node:util/types"

test("test Get API", async function ({ request }) {

    const resp = await request.get("https://jsonplaceholder.typicode.com/posts/1")

    const respbodyay = await resp.body()
    const respjson = await resp.json()
    const respheaders = await resp.headers()
    const respheadersasarray = await resp.headersArray()
    const respstatus = await resp.status()
    const respstatustext = await resp.statusText()

    console.log(respbodyay);
    console.log(respjson);
    console.log(respheaders);
    console.log(respheadersasarray);
    console.log(respstatus);
    console.log(respstatustext);

    expect(respstatus).toBe(200);
    expect(respstatustext).toBe("OK");
    expect(resp.ok()).toBeTruthy();
    expect(respjson).toHaveProperty("userId", 1);
    expect(respjson).toHaveProperty("id", 1);
    expect(respjson).toHaveProperty("title", "sunt aut facere repellat provident occaecati excepturi optio reprehenderit");
    expect(respjson.body).toContain("quia et suscipit");

})