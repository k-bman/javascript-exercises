const fibonacci = function(n) {
  if (typeof n !== 'number' || Number.isNaN(n) || n < 1) {
    return "OOPS";
  }

  let a = 1;
  let b = 1;
  for (let i = 3; i <= n; i++) {
    [a, b] = [b, a + b];
  }
  return b;
};

// Do not edit below this line
module.exports = fibonacci;
