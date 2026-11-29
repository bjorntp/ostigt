package app.ostigt.cheese;

import static org.hamcrest.Matchers.contains;
import static org.hamcrest.Matchers.hasSize;
import static org.hamcrest.Matchers.nullValue;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.user;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import app.ostigt.IntegrationTest;
import app.ostigt.auth.domain.AppUserPrincipal;
import com.jayway.jsonpath.JsonPath;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;

class CheeseApiIntegrationTest extends IntegrationTest {

    private AppUserPrincipal me;

    @BeforeEach
    void setUp() {
        me = newUser();
    }

    @Test
    void createWithFirstTastingAndFetchDetail() throws Exception {
        String id = create(me, """
                {"name": "  Comté ", "producer": "Fort Saint Antoine", "origin": "France",
                 "milk": "COW", "ageMonths": 24, "wouldBuyAgain": true,
                 "types": ["PASTA_FILATA", "HARD", "HARD"],
                 "firstTasting": {"tastedOn": "2026-11-01", "rating": 4.5, "notes": "Brown butter", "price": 89.5,
                                  "whereBought": "Saluhallen"}}
                """);

        as(me, get("/api/cheeses/" + id))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Comté"))
                .andExpect(jsonPath("$.types", contains("HARD", "PASTA_FILATA")))
                .andExpect(jsonPath("$.avgRating").value(4.5))
                .andExpect(jsonPath("$.tastings", hasSize(1)))
                .andExpect(jsonPath("$.tastings[0].tastedOn").value("2026-11-01"))
                .andExpect(jsonPath("$.tastings[0].whereBought").value("Saluhallen"));
    }

    @Test
    void nameIsTheOnlyRequiredField() throws Exception {
        String id = create(me, "{\"name\": \"Mystery wedge\"}");
        as(me, get("/api/cheeses/" + id))
                .andExpect(jsonPath("$.milk").value(nullValue()))
                .andExpect(jsonPath("$.avgRating").value(nullValue()))
                .andExpect(jsonPath("$.tastings", hasSize(0)));
    }

    @Test
    void listFiltersAndSorts() throws Exception {
        create(me, """
                {"name": "Manchego", "origin": "Spain", "milk": "SHEEP", "types": ["HARD"],
                 "firstTasting": {"rating": 4.0}}""");
        create(me, """
                {"name": "Garrotxa", "origin": "Spain", "milk": "GOAT", "types": ["SEMI_HARD", "WASHED_RIND"],
                 "firstTasting": {"rating": 3.0}}""");
        create(me, """
                {"name": "Comté", "origin": "France", "milk": "COW", "types": ["HARD"],
                 "firstTasting": {"rating": 5.0}}""");
        create(me, "{\"name\": \"Unrated\", \"milk\": \"COW\"}");

        as(me, get("/api/cheeses"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[*].name", contains("Comté", "Manchego", "Garrotxa", "Unrated")))
                .andExpect(jsonPath("$[0].tastingCount").value(1))
                .andExpect(jsonPath("$[0].latestRating").value(5.0));

        as(me, get("/api/cheeses").param("sort", "name"))
                .andExpect(jsonPath("$[*].name", contains("Comté", "Garrotxa", "Manchego", "Unrated")));

        create(me, "{\"name\": \"Ädelost\"}");
        create(me, "{\"name\": \"Åseda\"}");
        create(me, "{\"name\": \"Västerbotten\"}");
        as(me, get("/api/cheeses").param("sort", "name"))
                .andExpect(jsonPath("$[*].name",
                        contains("Comté", "Garrotxa", "Manchego", "Unrated", "Västerbotten", "Åseda", "Ädelost")));
        as(me, get("/api/cheeses").param("milk", "GOAT"))
                .andExpect(jsonPath("$[*].name", contains("Garrotxa")));
        // Types match if the cheese has any of them.
        as(me, get("/api/cheeses").param("type", "WASHED_RIND").param("type", "BLUE").param("sort", "name"))
                .andExpect(jsonPath("$[*].name", contains("Garrotxa")));
        as(me, get("/api/cheeses").param("type", "HARD").param("type", "SEMI_HARD").param("sort", "name"))
                .andExpect(jsonPath("$[*].name", contains("Comté", "Garrotxa", "Manchego")));
        as(me, get("/api/cheeses").param("type", "CHEDDARISH")).andExpect(status().isBadRequest());
        as(me, get("/api/cheeses").param("q", "spa").param("sort", "name"))
                .andExpect(jsonPath("$[*].name", contains("Garrotxa", "Manchego")));
        as(me, get("/api/cheeses").param("sort", "bogus")).andExpect(status().isBadRequest());
    }

    @Test
    void tastingLifecycle() throws Exception {
        String cheeseId = create(me, "{\"name\": \"Gruyère\", \"firstTasting\": {\"tastedOn\": \"2026-10-01\", \"rating\": 4.0}}");

        String tastingId = JsonPath.read(as(me, post("/api/cheeses/" + cheeseId + "/tastings")
                        .content("{\"tastedOn\": \"2026-11-20\", \"rating\": 5.0, \"notes\": \"Better aged\"}"))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString(), "$.id");

        as(me, get("/api/cheeses/" + cheeseId))
                .andExpect(jsonPath("$.avgRating").value(4.5))
                .andExpect(jsonPath("$.tastings[0].id").value(tastingId));

        as(me, put("/api/tastings/" + tastingId).content("{\"tastedOn\": \"2026-11-20\", \"rating\": 3.0}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.rating").value(3.0))
                .andExpect(jsonPath("$.notes").value(nullValue()));

        as(me, get("/api/cheeses")).andExpect(jsonPath("$[0].latestRating").value(3.0))
                .andExpect(jsonPath("$[0].lastTastedOn").value("2026-11-20"));

        as(me, delete("/api/tastings/" + tastingId)).andExpect(status().isNoContent());
        as(me, get("/api/cheeses/" + cheeseId))
                .andExpect(jsonPath("$.tastings", hasSize(1)))
                .andExpect(jsonPath("$.avgRating").value(4.0));

        as(me, delete("/api/cheeses/" + cheeseId)).andExpect(status().isNoContent());
        as(me, get("/api/cheeses/" + cheeseId)).andExpect(status().isNotFound());
    }

    @Test
    void updateReplacesFieldsAndTypes() throws Exception {
        String id = create(me, "{\"name\": \"Brie\", \"types\": [\"BLOOMY_RIND\", \"SEMI_SOFT\"]}");
        as(me, put("/api/cheeses/" + id).content("{\"name\": \"Brie de Meaux\", \"milk\": \"COW\", \"types\": [\"BLOOMY_RIND\"]}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Brie de Meaux"))
                .andExpect(jsonPath("$.types", contains("BLOOMY_RIND")));
    }

    @Test
    void invalidInputGivesProblemDetail() throws Exception {
        as(me, post("/api/cheeses").content("{\"name\": \" \", \"firstTasting\": {\"rating\": 4.3}}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400))
                .andExpect(jsonPath("$.errors.name").exists())
                .andExpect(jsonPath("$['errors']['firstTasting.rating']").value("must be in steps of 0.5"));

        as(me, post("/api/cheeses").content("{\"name\": \"x\", \"milk\": \"CAMEL\"}"))
                .andExpect(status().isBadRequest());
        as(me, post("/api/cheeses").content("{\"name\": \"x\", \"types\": [\"SQUEAKY\"]}"))
                .andExpect(status().isBadRequest());
    }

    @Test
    void usersCannotSeeOrChangeEachOthersCheeses() throws Exception {
        String id = create(me, "{\"name\": \"Mine\", \"firstTasting\": {\"rating\": 4.0}}");
        String tastingId = JsonPath.read(as(me, get("/api/cheeses/" + id))
                .andReturn().getResponse().getContentAsString(), "$.tastings[0].id");
        AppUserPrincipal other = newUser();

        as(other, get("/api/cheeses")).andExpect(jsonPath("$", hasSize(0)));
        as(other, get("/api/cheeses/" + id)).andExpect(status().isNotFound());
        as(other, put("/api/cheeses/" + id).content("{\"name\": \"Stolen\"}")).andExpect(status().isNotFound());
        as(other, delete("/api/cheeses/" + id)).andExpect(status().isNotFound());
        as(other, post("/api/cheeses/" + id + "/tastings").content("{\"rating\": 1.0}")).andExpect(status().isNotFound());
        as(other, put("/api/tastings/" + tastingId).content("{\"rating\": 1.0}")).andExpect(status().isNotFound());
        as(other, delete("/api/tastings/" + tastingId)).andExpect(status().isNotFound());

        as(me, get("/api/cheeses/" + id))
                .andExpect(jsonPath("$.name").value("Mine"))
                .andExpect(jsonPath("$.tastings", hasSize(1)));
    }

    private String create(AppUserPrincipal owner, String json) throws Exception {
        String body = as(owner, post("/api/cheeses").content(json))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();
        return JsonPath.read(body, "$.id");
    }

    private ResultActions as(AppUserPrincipal principal, MockHttpServletRequestBuilder request) throws Exception {
        return mvc.perform(request.with(user(principal)).with(csrf()).contentType(MediaType.APPLICATION_JSON));
    }
}
