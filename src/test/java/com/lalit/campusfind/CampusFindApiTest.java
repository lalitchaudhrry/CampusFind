package com.lalit.campusfind;

import com.jayway.jsonpath.JsonPath;
import com.lalit.campusfind.demo.DemoData;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;

import java.time.LocalDate;

import static org.hamcrest.Matchers.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

/** Runs the whole app against an in-memory database, starting from the demo data. */
@SpringBootTest
@AutoConfigureMockMvc
class CampusFindApiTest {

    @Autowired
    private MockMvc mvc;
    @Autowired
    private DemoData demoData;

    @BeforeEach
    void startFresh() {
        demoData.reset();
    }

    @Test
    void visitorsCanBrowseButNeverSeeContactDetails() throws Exception {
        mvc.perform(get("/api/lost?keyword=LIBRARY")).andExpect(status().isOk())
                .andExpect(jsonPath("$.total").value(1))
                .andExpect(jsonPath("$.items[0].postedBy").value("Demo"))
                .andExpect(content().string(not(containsString("campusfind.test"))))
                .andExpect(content().string(not(containsString("password"))));
        mvc.perform(get("/api/found?category=KEYS")).andExpect(jsonPath("$.total").value(1));
        mvc.perform(get("/api/stats")).andExpect(jsonPath("$.returned").value(1));
    }

    @Test
    void reportingNeedsAnAccount() throws Exception {
        mvc.perform(json(post("/api/lost"), item("Pen", null))).andExpect(status().isUnauthorized());
        mvc.perform(get("/api/lost/my-items")).andExpect(status().isUnauthorized());
        mvc.perform(get("/api/lost/my-items").header("Authorization", "Bearer broken")).andExpect(status().isUnauthorized());
    }

    @Test
    void registerThenLogIn() throws Exception {
        String body = """
                {"fullName":"Asha Rao","email":"Asha@Example.com","password":"long-enough","phone":"9999999999"}""";
        mvc.perform(json(post("/api/auth/register"), body)).andExpect(status().isCreated())
                .andExpect(jsonPath("$.token").isNotEmpty());
        mvc.perform(json(post("/api/auth/register"), body)).andExpect(status().isConflict());
        login("asha@example.com", "long-enough");
        mvc.perform(json(post("/api/auth/login"), "{\"email\":\"asha@example.com\",\"password\":\"wrong\"}"))
                .andExpect(status().isUnauthorized());
        mvc.perform(json(post("/api/auth/register"), "{\"email\":\"x\"}")).andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fields.email").value("Enter a valid email"));
    }

    @Test
    void onlyTheOwnerCanChangeOrDeleteAReport() throws Exception {
        String meera = demoLogin("meera"), kabir = demoLogin("kabir");
        int id = create("/api/lost", item("Red pen", null), meera);

        mvc.perform(as(kabir, delete("/api/lost/" + id))).andExpect(status().isForbidden());
        mvc.perform(as(kabir, json(put("/api/lost/" + id), item("Mine now", null)))).andExpect(status().isForbidden());

        mvc.perform(as(meera, json(put("/api/lost/" + id), item("Green pen", null)))).andExpect(jsonPath("$.itemName").value("Green pen"));
        mvc.perform(as(meera, delete("/api/lost/" + id))).andExpect(status().isNoContent());
        mvc.perform(get("/api/lost/" + id)).andExpect(status().isNotFound());
    }

    @Test
    void aFoundItemNeedsAQuestionAndARealDate() throws Exception {
        String meera = demoLogin("meera");
        mvc.perform(as(meera, json(post("/api/found"), item("Pen", null)))).andExpect(status().isBadRequest());
        mvc.perform(as(meera, json(post("/api/found"), item("Pen", "Which brand?").replace(LocalDate.now().toString(), "2999-01-01"))))
                .andExpect(status().isBadRequest()).andExpect(jsonPath("$.fields.date").exists());
    }

    @Test
    void aLostItemIsMatchedClaimedAndReturned() throws Exception {
        String demo = demoLogin("demo"), zoya = demoLogin("zoya");
        int lostId = read(mvc.perform(get("/api/lost?keyword=headphones")).andReturn().getResponse().getContentAsString(), "$.items[0].id");
        String matches = mvc.perform(get("/api/lost/" + lostId + "/matches"))
                .andExpect(jsonPath("$[0].item.itemName").value("Headphones, blue"))
                .andExpect(jsonPath("$[0].score").value(greaterThan(80)))
                .andReturn().getResponse().getContentAsString();
        int foundId = read(matches, "$[0].item.id");
        mvc.perform(get("/api/found/" + foundId + "/matches")).andExpect(jsonPath("$[0].item.id").value(lostId));

        String claim = "{\"answer\":\"A sun\",\"lostItemId\":" + lostId + "}";
        int claimId = create("/api/found/" + foundId + "/claims", claim, demo);
        mvc.perform(as(demo, json(post("/api/found/" + foundId + "/claims"), claim))).andExpect(status().isConflict());
        mvc.perform(as(zoya, json(post("/api/found/" + foundId + "/claims"), "{\"answer\":\"me\"}"))).andExpect(status().isConflict());
        mvc.perform(as(demo, get("/api/claims/made"))).andExpect(jsonPath("$[0].contact").value(nullValue()));

        mvc.perform(as(demo, post("/api/claims/" + claimId + "/accept"))).andExpect(status().isForbidden());
        mvc.perform(as(zoya, post("/api/claims/" + claimId + "/accept"))).andExpect(status().isOk())
                .andExpect(jsonPath("$.contact.email").value("demo@campusfind.test"));
        mvc.perform(as(demo, get("/api/claims/made"))).andExpect(jsonPath("$[0].contact.email").value("zoya@campusfind.test"));
        mvc.perform(get("/api/lost/" + lostId)).andExpect(jsonPath("$.status").value("RETURNED"));
        mvc.perform(get("/api/found?keyword=headphones")).andExpect(jsonPath("$.total").value(0));

        // Reports with claims can still be deleted
        mvc.perform(as(demo, delete("/api/lost/" + lostId))).andExpect(status().isNoContent());
        mvc.perform(as(zoya, delete("/api/found/" + foundId))).andExpect(status().isNoContent());
    }

    @Test
    void onlyRealImagesAreStored() throws Exception {
        String meera = demoLogin("meera");
        byte[] png = {(byte) 0x89, 'P', 'N', 'G', 13, 10, 26, 10, 0, 0, 0, 0, 0, 0};
        String saved = mvc.perform(as(meera, multipart("/api/photos").file(new MockMultipartFile("photo", png))))
                .andExpect(status().isCreated()).andReturn().getResponse().getContentAsString();
        mvc.perform(get(JsonPath.<String>read(saved, "$.imageUrl"))).andExpect(content().contentType(MediaType.IMAGE_PNG))
                .andExpect(content().bytes(png));
        mvc.perform(as(meera, multipart("/api/photos").file(new MockMultipartFile("photo", "<script>alert(1)</script>".getBytes()))))
                .andExpect(status().isBadRequest());
    }

    private String item(String name, String question) {
        return """
                {"itemName":"%s","description":"With a cap","category":"OTHER","location":"Canteen","date":"%s"%s}"""
                .formatted(name, LocalDate.now(), question == null ? "" : ",\"secretQuestion\":\"" + question + "\"");
    }

    private int create(String url, String body, String token) throws Exception {
        return read(mvc.perform(as(token, json(post(url), body))).andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString(), "$.id");
    }

    private String demoLogin(String name) throws Exception {
        return login(name + "@campusfind.test", "campusfind-demo");
    }

    private String login(String email, String password) throws Exception {
        return JsonPath.read(mvc.perform(json(post("/api/auth/login"),
                        "{\"email\":\"%s\",\"password\":\"%s\"}".formatted(email, password)))
                .andExpect(status().isOk()).andReturn().getResponse().getContentAsString(), "$.token");
    }

    private int read(String json, String path) {
        return JsonPath.<Integer>read(json, path);
    }

    private <T extends MockHttpServletRequestBuilder> T json(T request, String body) {
        request.contentType(MediaType.APPLICATION_JSON).content(body);
        return request;
    }

    private <T extends org.springframework.test.web.servlet.request.AbstractMockHttpServletRequestBuilder<?>> T as(String token, T request) {
        request.header("Authorization", "Bearer " + token);
        return request;
    }
}
