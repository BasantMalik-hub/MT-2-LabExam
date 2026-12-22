import express from "express";

const app = express();
const PORT = 3000;

app.use(express.json());

let events = [
  {
    id: 1,
    name: "Web Dev Bootcamp",
    club: "Coding Club",
    category: "Technical",
    fee: 200,
    seatsLeft: 30,
  },
  {
    id: 2,
    name: "Photography Walk",
    club: "Photo Club",
    category: "Cultural",
    fee: 100,
    seatsLeft: 0,
  },
  {
    id: 3,
    name: "24-Hour Hackathon",
    club: "Coding Club",
    category: "Technical",
    fee: 300,
    seatsLeft: 12,
  },
];

// GET / -> HTML welcome message for the college fest
app.get("/", (req, res) => {
  res.status(200).send(`
    <!DOCTYPE html>
    <html lang="en">
      <head>
        <meta charset="UTF-8" />
        <title>College Fest Event Registration</title>
      </head>
      <body>
        <h1>Welcome to the College Fest Event Registration Portal!</h1>
        <p>Explore exciting technical, cultural, and business events, and register before seats run out.</p>
      </body>
    </html>
  `);
});

// GET /rules -> HTML page with a <ul> list of 3 event rules
app.get("/rules", (req, res) => {
  res.status(200).send(`
    <!DOCTYPE html>
    <html lang="en">
      <head>
        <meta charset="UTF-8" />
        <title>Event Rules</title>
      </head>
      <body>
        <h1>Event Rules</h1>
        <ul>
          <li>Carry a valid college ID card to every event venue.</li>
          <li>Registration fees must be paid prior to event participation.</li>
          <li>Participants must report 15 minutes before the scheduled start time.</li>
        </ul>
      </body>
    </html>
  `);
});

// GET /events -> Return all events as JSON
app.get("/events", (req, res) => {
  res.status(200).json(events);
});

// GET /events/:id -> Return one event as JSON; 404 if not found
app.get("/events/:id", (req, res) => {
  const id = Number(req.params.id);
  const event = events.find((item) => item.id === id);

  if (!event) {
    return res.status(404).json({ message: "Event not found" });
  }

  return res.status(200).json(event);
});

// POST /events -> Add new event
app.post("/events", (req, res) => {
  const { id, name, club, category, fee, seatsLeft } = req.body ?? {};

  const isMissingField =
    id === undefined ||
    id === null ||
    typeof name !== "string" ||
    name.trim() === "" ||
    typeof club !== "string" ||
    club.trim() === "" ||
    typeof category !== "string" ||
    category.trim() === "" ||
    fee === undefined ||
    fee === null ||
    seatsLeft === undefined ||
    seatsLeft === null;

  if (isMissingField) {
    return res.status(400).json({
      message:
        "All fields (id, name, club, category, fee, seatsLeft) are required",
    });
  }

  if (typeof fee !== "number" || !Number.isFinite(fee) || fee <= 0) {
    return res.status(400).json({
      message: "Fee must be a positive number",
    });
  }

  const numericId = Number(id);
  if (events.some((item) => item.id === numericId)) {
    return res.status(409).json({
      message: `Event with id ${numericId} already exists`,
    });
  }

  const newEvent = {
    id: numericId,
    name: name.trim(),
    club: club.trim(),
    category: category.trim(),
    fee,
    seatsLeft,
  };

  events.push(newEvent);

  return res.status(201).json({
    message: "Event added successfully",
    event: newEvent,
  });
});

// PUT /events/:id -> Update event details without allowing id to change
app.put("/events/:id", (req, res) => {
  const id = Number(req.params.id);
  const event = events.find((item) => item.id === id);

  if (!event) {
    return res.status(404).json({ message: "Event not found" });
  }

  const { name, club, category, fee, seatsLeft } = req.body ?? {};

  if (
    fee !== undefined &&
    (typeof fee !== "number" || !Number.isFinite(fee) || fee <= 0)
  ) {
    return res.status(400).json({
      message: "Fee must be a positive number",
    });
  }

  if (name !== undefined) event.name = name;
  if (club !== undefined) event.club = club;
  if (category !== undefined) event.category = category;
  if (fee !== undefined) event.fee = fee;
  if (seatsLeft !== undefined) event.seatsLeft = seatsLeft;

  return res.status(200).json(event);
});

// DELETE /events/:id -> Delete event
app.delete("/events/:id", (req, res) => {
  const id = Number(req.params.id);
  const index = events.findIndex((item) => item.id === id);

  if (index === -1) {
    return res.status(404).json({ message: "Event not found" });
  }

  const [deletedEvent] = events.splice(index, 1);

  return res.status(200).json({
    message: "Event deleted successfully",
    event: deletedEvent,
  });
});

// POST /events/:id/register -> Reduce seatsLeft by 1
app.post("/events/:id/register", (req, res) => {
  const id = Number(req.params.id);
  const event = events.find((item) => item.id === id);

  if (!event) {
    return res.status(404).json({ message: "Event not found" });
  }

  if (event.seatsLeft === 0) {
    return res.status(400).json({
      message: "Registration closed: no seats left for this event",
    });
  }

  event.seatsLeft -= 1;

  return res.status(200).json(event);
});

// Unknown routes handler (Express 5 compatible)
app.use((req, res) => {
  res.status(404).json({ message: "Route not found" });
});

// Error-handling middleware
app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
    return res.status(400).json({
      message: "Invalid JSON syntax in request body",
    });
  }

  console.error(err);
  return res.status(500).json({
    message: "Internal Server Error",
  });
});

app.listen(PORT, () => {
  console.log(`Express Server running at http://localhost:${PORT}`);
});
