// The Family Tree: families listed from the BOTTOM of the tree upward.
// Each person gets one game case. To finish a game: put it in games/<id>/,
// its case cover in covers/<id>.png (3:4 portrait), then add title, blurb,
// cover and url to the person and set ready:true.
window.FAMILY_TREE = {
  families: [
    { name: "Shannon & Tim Babcock", people: [
      // Finished example:
      // { id:"shannon", star:"Shannon", title:"Shannon's Bake-Off", blurb:"Catch the ingredients before the timer dings!",
      //   cover:"covers/shannon.png", url:"games/shannon/", color:"#e2574c", ready:true },
      { id:"shannon", star:"Shannon", color:"#e2574c" },
      { id:"tim", star:"Tim", color:"#3fa7d6" }
    ]}
    // Next family goes here; it shows on the branch above.
  ]
};
