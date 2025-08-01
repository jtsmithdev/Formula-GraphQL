const mongoose = require('mongoose');
const bcrypt = require("bcrypt");
const countries = require("../src/config/defaults/countries.json");

const UserSchema = new mongoose.Schema({
  name: { type: String },
  username: { type: String, required: true },
  password: { type: String, required: true },
  roleId: String,
});

const RoleSchema = new mongoose.Schema({
  name: { type: String }
});

const RegionSchema = new mongoose.Schema({
  name: { type: String },
  city: { type: String },
  county: { type: String },
  state: { type: String },
  country: { type: String, required: true },
})

const User = mongoose.model("users", UserSchema);
const Role = mongoose.model("roles", RoleSchema);
const Region = mongoose.model("regions", RegionSchema);

const createRegion = async (region) => {
  try {
    await Region.create(region);
  } catch (err) {
    console.error("create region error", JSON.stringify(err, null, 2));
  }
};

const preSetupDb = async () => {
  // drop already existing collections
  await mongoose.connection.dropDatabase();

  const role = await Role.create({ name: "creator" });
  const roleId = role.toObject()._id;

  const salt = await bcrypt.genSalt(10);
  const hash = await bcrypt.hash("admin", salt);

  const dbUser = await User.create({
    name: "Test",
    username: "admin",
    password: hash,
    roleId
  });

  const user = dbUser.toObject();

  const regions = countries.map((co) => createRegion({ name: co.Name, country: co.Code }));
  await Promise.all(regions)
    .catch((err) => console.error("add regions error", JSON.stringify(err, null, 2)));

  return {
    name: user.name,
    username: user.username,
    password: "admin",
    roleId: user.roleId,
  };
};

module.exports = { User, Role, preSetupDb }
