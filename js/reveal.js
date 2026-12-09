// Sidebar
function showSidebar() {
    const sideBar = document.querySelector(".side-bar")
    const overlay = document.getElementById('overlay')

    sideBar.style.display = 'flex'
    overlay.style.display = 'block'
}

function hideSidebar() {
    const sideBar = document.querySelector(".side-bar")
    const overlay = document.getElementById('overlay')

    sideBar.style.display = 'none'
    overlay.style.display = 'none'
}

//
window.addEventListener('resize', () => {
    if (window.innerWidth > 768) {
        hideSidebar();
    }
});