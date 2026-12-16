function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json",
    },
  });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname;
    const method = request.method;

    // GET ALL CITIES
    if (path === "/api/cities" && method === "GET") {
      const { results } = await env.DB.prepare(
        "SELECT * FROM cities ORDER BY id",
      ).all();

      const cities = results.map((city) => ({
        id: city.id,
        cityName: city.cityName,
        country: city.country,
        emoji: city.emoji,
        date: city.date,
        notes: city.notes,
        position: {
          lat: city.lat,
          lng: city.lng,
        },
      }));

      return json(cities);
    }

    // GET ONE CITY
    const match = path.match(/^\/api\/cities\/(\d+)$/);

    if (match && method === "GET") {
      const id = Number(match[1]);

      const city = await env.DB.prepare("SELECT * FROM cities WHERE id = ?")
        .bind(id)
        .first();

      if (!city) {
        return json({ message: "City not found" }, 404);
      }

      return json({
        ...city,
        position: {
          lat: city.lat,
          lng: city.lng,
        },
      });
    }

    // CREATE CITY
    if (path === "/api/cities" && method === "POST") {
      try {
        const city = await request.json();
        const { cityName, country, emoji, date, notes, position } = city;

        if (
          !cityName ||
          !country ||
          !position ||
          typeof position.lat !== "number" ||
          typeof position.lng !== "number"
        ) {
          return json({ message: "Invalid city data" }, 400);
        }

        const result = await env.DB.prepare(
          `
          INSERT INTO cities
          (cityName, country, emoji, date, notes, lat, lng)
          VALUES (?, ?, ?, ?, ?, ?, ?)
        `,
        )
          .bind(
            cityName,
            country,
            emoji || "",
            date || new Date().toISOString(),
            notes || "",
            position.lat,
            position.lng,
          )
          .run();

        return json(
          {
            id: result.meta.last_row_id,
            ...city,
          },
          201,
        );
      } catch {
        return json({ message: "Invalid request body" }, 400);
      }
    }

    // DELETE CITY
    if (match && method === "DELETE") {
      const id = Number(match[1]);

      const result = await env.DB.prepare("DELETE FROM cities WHERE id = ?")
        .bind(id)
        .run();

      if (result.meta.changes === 0) {
        return json({ message: "City not found" }, 404);
      }

      return json({ message: "City deleted successfully" });
    }

    // UPDATE CITY
    if (match && method === "PUT") {
      try {
        const id = Number(match[1]);
        const city = await request.json();
        const { cityName, country, emoji, date, notes, position } = city;

        if (
          !cityName ||
          !country ||
          !position ||
          typeof position.lat !== "number" ||
          typeof position.lng !== "number"
        ) {
          return json({ message: "Invalid city data" }, 400);
        }

        const result = await env.DB.prepare(
          `
          UPDATE cities
          SET cityName = ?, country = ?, emoji = ?,
              date = ?, notes = ?, lat = ?, lng = ?
          WHERE id = ?
        `,
        )
          .bind(
            cityName,
            country,
            emoji || "",
            date || new Date().toISOString(),
            notes || "",
            position.lat,
            position.lng,
            id,
          )
          .run();

        if (result.meta.changes === 0) {
          return json({ message: "City not found" }, 404);
        }

        return json({ id, ...city });
      } catch {
        return json({ message: "Invalid request body" }, 400);
      }
    }

    return json({ message: "Route not found" }, 404);
  },
};
