
document.addEventListener("DOMContentLoaded", function () {

    const mainImage = document.getElementById("mainProductImage");
    const thumbnails = document.querySelectorAll(".thumbnail");
    const prevButton = document.getElementById("prevImage");
    const nextButton = document.getElementById("nextImage");

    if (!mainImage || thumbnails.length === 0) return;

    let currentIndex = 0;

    const images = Array.from(thumbnails).map(function (thumbnail) {
        return thumbnail.querySelector("img").src;
    });

    function showImage(index) {
        currentIndex = (index + images.length) % images.length;

        mainImage.src = images[currentIndex];

        thumbnails.forEach(function (thumbnail, i) {
            thumbnail.classList.toggle("active", i === currentIndex);
        });
    }

    // Previous image
    prevButton.addEventListener("click", function () {
        showImage(currentIndex - 1);
    });

    // Next image
    nextButton.addEventListener("click", function () {
        showImage(currentIndex + 1);
    });

    // Thumbnail click
    thumbnails.forEach(function (thumbnail) {
        thumbnail.addEventListener("click", function () {
            showImage(Number(thumbnail.dataset.index));
        });
    });

});
