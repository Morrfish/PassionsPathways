// =====================================================================================
// THE SHARED ONLINE FAMILY GALLERY IS NOT BUILT. This file is the one place it plugs in.
//
// The plan describes a "Fisher family gallery online": finished pictures hung in a shared
// gallery, and anyone with the family code voting with stars. That needs a server (somewhere
// to keep pictures and votes, and to check the family code), and this game is static files
// only. So everything here is switched off, nothing is sent anywhere, and the game never
// shows an online button while `enabled` is false.
//
// To add it later, fill in the four functions below against a real backend and set
// enabled:true. The rest of the game already calls them in the right places:
//   - studio.js, after a picture is hung:  CW.FamilyGallery.offerShare(entry)
//   - studio.js, gallery screen header:    CW.FamilyGallery.enabled -> shows a "Family gallery" tab
// An entry is { id, img (JPEG data URL, 640x480), title, by, frame, kind:"art"|"salon", ribbon }.
// =====================================================================================
(function () {
  "use strict";
  CW.FamilyGallery = {
    enabled: false,
    // check the family code with the server; resolve true/false
    join: function (familyCode) { return Promise.resolve(false); },
    // upload one hung picture; resolve its shared id
    share: function (entry) { return Promise.reject(new Error("The online family gallery is not set up.")); },
    // list shared pictures: [{ id, img, title, by, frame, stars, votes }]
    list: function () { return Promise.resolve([]); },
    // give a picture 1 to 5 stars
    vote: function (sharedId, stars) { return Promise.reject(new Error("The online family gallery is not set up.")); },
    // called by the game after a picture is hung on the device's own wall
    offerShare: function (entry) { if (!this.enabled) return; /* ask, then this.share(entry) */ }
  };
})();
