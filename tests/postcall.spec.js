import {test, expect} from"@playwright/test"

test("post call example with token and booking ID",async function({request})
{
    const authdata= {
                         "username" : "admin",
                         "password" : "password123"
                    }

    const response= await request.post("https://restful-booker.herokuapp.com/auth",{headers:{"Content-Type":"application/json"},data:authdata})

    console.log(await response.status());

    //console.log(await response.json());

    const reponseData=await response.json();

    expect(reponseData.token).not.toBeNull()

})

test("post call example booking ID",async function({request})
{
    const bookingData= 
                    {
                         "firstname" : "Om",
                         "lastname" : "Pokar",
                         "totalprice" : 111,
                         "depositpaid" : true,
                         "bookingdates" : {
                                                 "checkin" : "2018-01-01",
                                                 "checkout" : "2019-01-01"
                                          },
                         "additionalneeds" : "Breakfast"
                    }

    const response= await request.post("https://restful-booker.herokuapp.com/booking",{headers:{"Content-Type":"application/json"},data:bookingData})

    console.log(await response.status());

    //console.log(await response.json());

    const responseData=await response.json();

    console.log(responseData);

    console.log(responseData.bookingid);

    expect(responseData.bookingid).not.toBeNull();

    expect(responseData.booking.firstname).toBe(bookingData.firstname);



})