// Enums and constants matching database schema

// Role enum
const ROLE = {
  DEVOTEE: 1,
  MENTOR: 2,
  ADMIN: 3
};

// Gender enum
const GENDER = {
  MALE: 1,
  FEMALE: 2,
  OTHER: 3
};

// Community Type enum
const COMMUNITY_TYPE = {
  VOICE: 1,
  BACE: 2,
  TEMPLE_IYF: 3,
  BRAHMACHARI: 4,
  CONGREGATION: 5,
  KIDS_TEENS: 6
};

// Temple enum
const TEMPLE = {
  ISKCON_PRAYAGRAJ: 1,
  ISKCON_VARANASI: 2,
  OTHER: 3
};

// Center Type enum
const CENTER_TYPE = {
  TEMPLE: 1,
  VOICE: 2,
  BACE: 3
};

module.exports = {
  ROLE,
  GENDER,
  COMMUNITY_TYPE,
  TEMPLE,
  CENTER_TYPE
};

