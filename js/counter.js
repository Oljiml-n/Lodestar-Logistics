// Counter animation
// const numbers = document.querySelectorAll(".counter");
// const speed = 200;

// numbers.forEach(number => {
//     const updateCount  = () => {
//         const target = +number.getAttribute('data-target');
//         const count = +number.innerText;

//         const inc = target / speed
//         if(count < target) {
//             number.innerText = count + inc;
//             setTimeout(updateCount, 1)
//         } else {
//             number.innerText = target
//         }
//     }

//     updateCount()
// })

const numbers = document.querySelectorAll(".counter");
const duration = 1000; // total time for each number, in milliseconds

function startCounter(number) {
  const target = +number.getAttribute("data-target");
  const stepTime = duration / target; // 36 ticks quickly, 2 ticks slowly
  let count = 0;

  const timer = setInterval(() => {
    count += 1;
    number.textContent = count;

    if (count === target) {
      clearInterval(timer);
    }
  }, stepTime);
};

const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
        startCounter(entry.target)
      observer.unobserve(entry.target);
    }
  });
});

numbers.forEach(number => observer.observe(number));
