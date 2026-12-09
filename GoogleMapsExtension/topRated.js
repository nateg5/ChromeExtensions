chrome.storage.local.get("props", function (item) {
  setInterval(() => {
    if (item?.props?.checked === false) {
      return;
    }
	
	let rawListings = document.getElementsByClassName("Nv2PK THOPZb CpccDe") || [];
	
	if(rawListings.length == 0) {
		return;
	}
	
	let listings = [];
	
	for(let i = 0; i < rawListings.length; i++) {
		listings.push(rawListings[i].parentElement);
	}
	
	let parentElement = listings[0].parentElement;
	
	let listingMaps = [];
	
	for(let i = 0; i < listings.length; i++) {
		let rating = Number(listings[i].getElementsByClassName("MW4etd")[0]?.innerText) || 0;
		let reviews = Number(listings[i].getElementsByClassName("UY7F9")[0]?.innerText.replace("(", "").replace(")", "").replace(",", "")) || 0;
		
		listingMaps.push({
			el: listings[i],
			rating: rating,
			reviews: reviews
		});
	}
	
	let sortedListings = listingMaps.slice().sort((a, b) => a.reviews - b.reviews);

	let weight = Math.floor(
		sortedListings[Math.floor(sortedListings.length / 2)].reviews / 10
	);
	
	let update = false;
	for(let i = 0; i < listingMaps.length; i++) {
		listingMaps[i].weightedRating = (listingMaps[i].rating * listingMaps[i].reviews) / (listingMaps[i].reviews + weight);
		if(update == false && i > 0 && listingMaps[i].weightedRating > listingMaps[i-1].weightedRating) {
			update = true;
		}
	}
	
	if(update == true) {
		listingMaps.sort((a, b) => a.weightedRating - b.weightedRating);
		
		for(let i = 0; i < listingMaps.length; i++) {
			parentElement.prepend(listingMaps[i].el);
		}
	}
  }, 1000);
});
