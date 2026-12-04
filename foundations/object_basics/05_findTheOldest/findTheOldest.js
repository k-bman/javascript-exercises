const findTheOldest = function(people) {
  const age = person =>
    (person.yearOfDeath ?? new Date().getFullYear()) - person.yearOfBirth;
  return people.reduce((oldest, person) =>
    age(person) > age(oldest) ? person : oldest
  );
};

// Do not edit below this line
module.exports = findTheOldest;
