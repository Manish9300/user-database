const { faker } = require("@faker-js/faker");
const mysql = require("mysql2");
const express = require("express");
const app = express();
const path = require("path");
const methodOverride = require("method-override");
const { v4: uuidv4 } = require("uuid");

app.use(methodOverride("_method"));
app.use(express.urlencoded({ extended: true }));
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "/views"));

const connection = mysql.createConnection({
  host: "localhost",
  user: "root",
  database: "delta_app",
  password: "manishpaul",
});

// To insert in bulk, we use faker
let getRandomUser = () => {
  return [
    faker.string.uuid(),
    faker.internet.username(),
    faker.internet.email(),
    faker.internet.password(),
  ];
};

// let q = "SHOW TABLES";

// Inserting New Data
// let q = "INSERT INTO user (id, username, email, password) VALUES (?, ?, ?, ?)";
// For single user where different values are placed in the placeholders

// let q = "INSERT INTO user (id, username, email, password) VALUES ?";

// let users = [
//   ["123b", "123_newuserb", "abc@gmail.comb", "abcb"],
//   ["123c", "123_newuserc", "abc@gmail.comc", "abcc"],
// ];

// To insert in bulk, we use a for loop

// let data = [];
// for (let i = 1; i <= 100; i++) {
//   // console.log(getRandomUser());
//   data.push(getRandomUser()); // 100 fake users
// }

//Home Route
app.get("/", (req, res) => {
  let q = `SELECT COUNT(*) FROM user`;
  try {
    connection.query(q, (err, result) => {
      if (err) throw err;
      let count = result[0]["COUNT(*)"];
      res.render("home.ejs", { count });
    });
  } catch (err) {
    console.log(err);
    res.send("some error in DB");
  }
});

// NOTE: No need to write connection.end() as connection will automatically end as soon as response is sent.

//Show Route
app.get("/user", (req, res) => {
  let q = `SELECT * FROM user`;
  try {
    connection.query(q, (err, users) => {
      if (err) throw err;
      res.render("showusers.ejs", { users });
    });
  } catch (err) {
    console.log(err);
    res.send("some error in DB");
  }
});

//Edit Route
app.get("/user/:id/edit", (req, res) => {
  let { id } = req.params;
  let q = `SELECT * FROM user WHERE id='${id}'`;

  try {
    connection.query(q, (err, result) => {
      if (err) throw err;
      let user = result[0];
      res.render("edit.ejs", { user });
    });
  } catch (err) {
    console.log(err);
    res.send("some error in DB");
  }
});

//UPDATE (DB) Route
app.patch("/user/:id", (req, res) => {
  let { id } = req.params;
  let { password: formPass, username: newUsername } = req.body;
  let q = `SELECT * FROM user WHERE id = '${id}'`;

  try {
    connection.query(q, (err, result) => {
      if (err) throw err;
      let user = result[0];
      if (formPass != user.password) {
        res.send("WRONG password");
      } else {
        let q2 = `UPDATE user SET username = '${newUsername}' WHERE id = '${id}'`;
        connection.query(q2, (err, result) => {
          if (err) throw err;
          res.redirect("/user");
        });
      }
    });
  } catch (err) {
    console.log(err);
    res.send("some error in DB");
  }
});

//ADD (DB) Route
app.get("/user/new", (req, res) => {
  res.render("new.ejs");
});

app.post("/user", (req, res) => {
  let { username: newUsername, email: newEmail, password: newPass } = req.body;
  let id = uuidv4();
  let newUser = { id, newUsername, newEmail, newPass };
  console.log(newUser);
  let q3 =
    "INSERT INTO user (id, username, email, password) VALUES (?, ?, ?, ?)";

  try {
    connection.query(
      q3,
      [id, newUsername, newEmail, newPass],
      (err, result) => {
        if (err) throw err;
        console.log(result);
        res.redirect("/user");
      },
    );
  } catch (err) {
    console.log(err);
    res.send("some error in DB");
  }
});

app.get("/user/:id", (req, res) => {
  let { id } = req.params;
  res.render("delete.ejs", { id });
});

//DELETE (DB) Route
app.delete("/user/:id", (req, res) => {
  let { id } = req.params;
  let { email: formEmail, password: formPass } = req.body;
  let q4 = `SELECT * FROM user WHERE id = '${id}'`;

  try {
    connection.query(q4, (err, result) => {
      if (err) throw err;
      console.log(result[0]);
      let user = result[0];
      if (formEmail !== user.email || formPass !== user.password) {
        res.send("WRONG Credentials. Please try again.");
      } else {
        let q5 = `DELETE FROM user WHERE email='${formEmail}' AND password='${formPass}'`;

        try {
          connection.query(q5, (err, result) => {
            if (err) throw err;
            console.log(result);
            res.redirect("/user");
          });
        } catch (err) {
          console.log(err);
          res.send("some error in DB");
        }
      }
    });
  } catch (err) {
    console.log(err);
    res.send("some error in DB");
  }
});

app.listen("3000", () => {
  console.log("server is listening to port 3000");
});

// try {
//   connection.query(q, [data], (err, result) => {
//     if (err) throw err;
//     console.log(result);
//     // console.log(result.length);
//     // console.log(result[0]);
//     // console.log(result[1]);
//   });
// } catch (err) {
//   console.log(err);
// }

// connection.end();
