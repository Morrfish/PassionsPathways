"""Interior prop sheets for ChatGPT: more furniture for inside the houses, so rooms stop repeating the
same oven, desk and bookshelf (owner 2026-12-03).

Writes:
  - art/interior_props_prompts.md in the project files (or ./interior_props_prompts.md): the prompts
  - tools/interior_props.json: the catalog that tools/cut_props.py cuts and game/js/art_props.js loads

Each sheet is TILE-<REALM>-PROPS-0N: a 6 x 4 grid of 24 single props, 128 x 128 each, on white.
Sheet 01 food and drink, 02 books, desks and offices, 03 shops and workshops, 04 homes, inns and play.
Install: save the PNG as assets/tiles/props/TILE-<REALM>-PROPS-0N.png, then
  python3 -I tools/cut_props.py && python3 tools/build_art_manifest.py
The game (art.js dressRoom) then mixes them into every room of that realm by the room's purpose.

Slots: K = tall piece that stands against a wall (shelf, cabinet, machine), T = table-height piece
(table, counter, crate, display), O = hearth, oven or stove, C = corner piece (plant, lamp, statue).
"""
import json
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)

REALM = {
    "PRO": ("Prologue Village", "a cozy storybook village: thatched and shingled cottages, paper and quill motifs everywhere", "cream paper, ink blue, wheat gold, soft meadow green and rose pink"),
    "SAK": ("Sakuraden", "an anime-inspired land: cherry blossoms, dojos, tatami rooms, paper lanterns, and a neon city of tower blocks and monorails", "blossom pink, lacquer red, dark cherry wood, cream paper and neon teal"),
    "CAP": ("Capeworth", "a comic-book city: bold ink outlines, halftone dot shading, newsrooms, hero offices, gadget labs, rainy alleys and harbor docks", "primary red, hero blue, newsprint cream, gadget yellow and ink black"),
    "TOO": ("Toonvale", "a cartoon world by animation era: rubber-hose 1930s rooms in greys, 1940s colour, 1950s desert diners, 1990s undersea towns and a shiny movie studio; squash-and-stretch shapes and wobbly lines", "cartoon red, sunny yellow, sky blue, cream and inky black"),
    "PAN": ("Pantheos", "a realm of myths with districts of many cultures (Greek, Egyptian, Norse, Chinese folklore, Celtic, Mesoamerican and the Wayfarer Isles), marble, gold leaf and woven cloth, always drawn respectfully with no idols or sacred symbols", "marble white, gold leaf, terracotta, jade and lapis blue"),
    "RES": ("Respawn Reach", "a video-game world: 8-bit plains with floating blocks, a mushroom town, a racetrack town, a block-built mining town, a neon arcade city and a castle town with checkpoint flags", "bright flat 8-bit colours: block brown, coin gold, mushroom red, pipe green and arcade magenta"),
    "HOL": ("Hollowmere", "a foggy cryptid country: log cabins, a lochside fishing town, a roadside diner, a crooked gothic village with a castle lab and storm tower; cosy and spooky-fun", "pine green, lantern amber, fog grey, plaid red and deep night blue"),
}

THEMES = {"01": ("Food and drink", ["food", "cafe", "noodle"]), "02": ("Books, desks and offices", ["study"]),
          "03": ("Shops and workshops", ["shop", "craft"]), "04": ("Homes, inns and play", ["home", "inn", "play"])}

# (name, slot, what to draw)
P = {}
P["PRO", "01"] = [
    ("bread_oven_small", "O", "a small round brick bread oven with a glowing door"), ("cooling_rack", "K", "a tall wooden rack of cooling loaves"),
    ("jam_shelf", "K", "a shelf of jam jars with cloth lids"), ("butter_churn", "C", "a wooden butter churn"),
    ("pie_table", "T", "a little table with three cooling pies"), ("cake_stand", "T", "a three-tier cake stand on a round table"),
    ("dough_trough", "T", "a wooden kneading trough of rising dough"), ("honey_pots", "T", "a crate of honey pots"),
    ("tea_cart", "T", "a wheeled tea cart with a teapot and cups"), ("cookie_jars", "T", "a counter of big glass cookie jars"),
    ("spice_cabinet", "K", "a cabinet of tiny labelled-by-colour spice drawers"), ("milk_cans", "C", "two tin milk cans"),
    ("hanging_herbs", "K", "a drying rack of hanging herbs and onions"), ("bread_basket_stand", "T", "a stand of wicker bread baskets"),
    ("apple_barrel", "C", "a barrel of red apples"), ("cheese_wheels", "T", "a board stacked with cheese wheels"),
    ("kitchen_dresser", "K", "a painted kitchen dresser with plates"), ("soup_stove", "O", "an iron cook stove with a bubbling soup pot"),
    ("kettle_hearth", "O", "a small hearth with a whistling kettle"), ("ice_box", "K", "an old wooden ice box"),
    ("cupcake_display", "T", "a glass dome of pastel cupcakes"), ("flower_vase_table", "T", "a café table with a vase of daisies"),
    ("sugar_sacks", "C", "a stack of sugar and oat sacks"), ("waffle_iron_table", "T", "a table with a waffle iron and a stack of waffles")]
P["PRO", "02"] = [
    ("map_table", "T", "a table with an unrolled village map"), ("card_catalog", "K", "a card catalog cabinet with many little drawers"),
    ("reading_chair", "C", "a big patchwork reading armchair"), ("globe_stand", "C", "a world globe on a wooden stand"),
    ("quill_desk", "T", "a writing desk with an inkwell and quill"), ("ladder_shelf", "K", "a ladder leaning on a tall bookshelf"),
    ("letter_sorter", "K", "a wall cabinet of pigeonholes full of letters"), ("typewriter_desk", "T", "a desk with an old typewriter"),
    ("book_pile", "C", "a wobbly tower of books"), ("chalk_easel", "C", "an easel with a blank chalkboard"),
    ("specimen_cabinet", "K", "a glass cabinet of pressed flowers and feathers"), ("scroll_barrel", "C", "a barrel of rolled-up scrolls"),
    ("candle_desk", "T", "a desk with a candle and open notebooks"), ("stamp_counter", "T", "a counter with rubber stamps and parcels"),
    ("magnifier_table", "T", "a table with a big magnifying glass on a stand"), ("filing_cabinet", "K", "a wooden filing cabinet"),
    ("clock_cabinet", "K", "a tall grandfather clock"), ("owl_perch", "C", "a wooden owl perch with a little blanket"),
    ("ink_bottle_shelf", "K", "a shelf of ink bottles in every colour"), ("study_bench", "T", "a long reading bench with cushions"),
    ("paper_crate", "T", "a crate of blank paper stacks"), ("bookbinding_table", "T", "a table with thread, glue and an open book"),
    ("lamp_stand", "C", "a tall brass reading lamp"), ("notice_desk", "T", "a desk with a bell and a guest book")]
P["PRO", "03"] = [
    ("ink_counter", "T", "a shop counter with ink bottles"), ("potion_shelf", "K", "a shelf of round potion bottles"),
    ("hat_stand", "C", "a hat stand with caps and bonnets"), ("ribbon_rack", "K", "a rack of ribbon spools"),
    ("scale_counter", "T", "a counter with a brass weighing scale"), ("basket_stack", "C", "a stack of woven baskets"),
    ("seed_drawers", "K", "a cabinet of seed packet drawers"), ("tool_wall", "K", "a pegboard of carpentry tools"),
    ("workbench", "T", "a carpenter's workbench with a plane and shavings"), ("anvil", "C", "a small anvil on a stump"),
    ("sewing_table", "T", "a sewing machine table with fabric"), ("dress_form", "C", "a dress form with a half-made coat"),
    ("pottery_wheel", "T", "a pottery wheel with a clay pot"), ("paint_shelf", "K", "a shelf of paint pots and brushes"),
    ("candle_rack", "K", "a rack of hand-dipped candles"), ("gift_display", "T", "a display table of wrapped gifts"),
    ("toy_shelf", "K", "a shelf of wooden toys"), ("barrel_counter", "T", "two barrels with a plank counter on top"),
    ("crate_pile", "C", "a pile of shipping crates"), ("lantern_display", "T", "a table of lanterns for sale"),
    ("broom_bucket", "C", "a bucket of brooms and feather dusters"), ("cash_register", "T", "a counter with an old brass cash register"),
    ("yarn_bins", "T", "bins of yarn balls"), ("window_display", "K", "a glass display cabinet of trinkets")]
P["PRO", "04"] = [
    ("quilt_chest", "T", "a painted chest with a folded quilt"), ("rocking_chair", "C", "a rocking chair with a cushion"),
    ("wardrobe", "K", "a painted wardrobe"), ("vanity", "T", "a vanity table with a round mirror"),
    ("bunk_bed_end", "K", "the end of a wooden bunk ladder and shelf"), ("toy_box", "T", "a toy box with a teddy bear peeking out"),
    ("piano", "K", "a small upright piano"), ("music_box_table", "T", "a side table with a music box"),
    ("cat_bed", "C", "a round basket cat bed with a cushion"), ("fern_stand", "C", "a fern on a tall plant stand"),
    ("dining_table", "T", "a round dining table with a tablecloth"), ("hearth_rug_fire", "O", "a stone fireplace with a kettle hook"),
    ("dresser", "K", "a chest of drawers with a lamp on top"), ("game_table", "T", "a table with a board game set up"),
    ("guest_desk", "T", "an inn check-in desk with a key board"), ("luggage_stack", "C", "a stack of suitcases"),
    ("wash_stand", "T", "a wash stand with a jug and bowl"), ("coat_rack", "C", "a coat rack with scarves"),
    ("bookcase_low", "K", "a low bookcase with picture books"), ("sofa_end", "T", "a small two-seat sofa"),
    ("umbrella_stand", "C", "an umbrella stand"), ("sewing_basket_table", "T", "a side table with a sewing basket"),
    ("plant_shelf", "K", "a ladder shelf of potted plants"), ("cradle", "T", "a wooden cradle with a blanket")]

P["SAK", "01"] = [
    ("ramen_counter", "T", "a ramen counter with steaming bowls"), ("noodle_pot", "O", "a big steaming noodle pot on a burner"),
    ("dango_grill", "O", "a charcoal grill with dango skewers"), ("mochi_mortar", "C", "a wooden mochi mortar and mallet"),
    ("tea_shelf", "K", "a shelf of tea tins and cups"), ("soy_barrels", "C", "two little soy-sauce barrels"),
    ("bento_display", "T", "a display of bento boxes"), ("rice_cooker_table", "T", "a low table with a rice cooker"),
    ("tofu_tank", "T", "a water tank of tofu blocks"), ("sushi_counter", "T", "a counter with sushi plates"),
    ("vending_machine", "K", "a drink vending machine (no text)"), ("taiyaki_stand", "T", "a taiyaki griddle stand"),
    ("tea_ceremony_set", "T", "a low tray with a tea ceremony set"), ("noren_kitchen", "K", "a kitchen doorway curtain with cherry blossoms"),
    ("onigiri_case", "T", "a glass case of onigiri"), ("kettle_brazier", "O", "an iron kettle on a brazier"),
    ("pickle_jars", "C", "big ceramic pickle jars"), ("dish_rack", "K", "a rack of drying bowls"),
    ("bubble_tea_bar", "T", "a bubble tea counter with cups"), ("melon_bread_shelf", "K", "a shelf of melon pan buns"),
    ("chopstick_tables", "T", "a small dining table with chopsticks"), ("parfait_case", "T", "a parfait display case"),
    ("lantern_menu", "C", "a stand with a red paper lantern (no text)"), ("ice_shaver", "T", "a kakigori ice shaver with syrup bottles")]
P["SAK", "02"] = [
    ("calligraphy_desk", "T", "a low desk with brush and ink stone"), ("scroll_shelf", "K", "a shelf of rolled scrolls"),
    ("school_lockers", "K", "school shoe lockers"), ("teacher_podium", "T", "a teacher's podium"),
    ("manga_shelf", "K", "a shelf of comic volumes"), ("computer_desk", "T", "a desk with a glowing computer"),
    ("office_cubicle", "T", "an office desk with a plant and papers"), ("whiteboard", "K", "a rolling whiteboard (blank)"),
    ("globe_lamp", "C", "a paper globe lamp on a stand"), ("trophy_shelf", "K", "a shelf of small trophies"),
    ("letter_boxes", "K", "a wall of post office boxes"), ("map_scroll_table", "T", "a table with a map scroll"),
    ("book_cart_sak", "T", "a library book cart"), ("science_bench", "T", "a school science bench with flasks"),
    ("bell_shelf", "K", "a shelf of glass wind chimes"), ("study_kotatsu", "T", "a kotatsu with homework on it"),
    ("filing_tansu", "K", "a stepped tansu chest of drawers"), ("radio_desk", "T", "a desk with a big broadcast microphone"),
    ("monitor_bank", "K", "a stack of glowing monitors"), ("bamboo_brush_pot", "C", "a pot of bamboo brushes"),
    ("club_sofa", "T", "a worn club-room sofa"), ("projector_cart", "T", "a cart with a slide projector"),
    ("printer", "K", "a big office printer"), ("bonsai_desk", "C", "a bonsai on a small stand")]
P["SAK", "03"] = [
    ("kimono_rack", "K", "a rack of folded kimono cloth"), ("sword_rack_wood", "K", "a rack of wooden practice swords"),
    ("forge_anvil", "C", "an anvil by a hammer stand"), ("forge_furnace", "O", "a small forge furnace glowing orange"),
    ("bolt_shelf", "K", "a shelf of fabric bolts"), ("sewing_low_table", "T", "a low sewing table with thread"),
    ("mecha_parts", "T", "a crate of robot parts"), ("tool_cart", "T", "a red rolling tool cart"),
    ("engine_stand", "C", "an engine on a stand"), ("gacha_machines", "K", "two capsule toy machines"),
    ("charm_display", "T", "a display of lucky charm keychains"), ("umbrella_rack", "C", "a rack of paper umbrellas"),
    ("fan_display", "K", "a wall of folding fans"), ("pottery_shelf", "K", "a shelf of glazed pottery"),
    ("koi_tank", "T", "a koi tank on a stand"), ("plushie_shelf", "K", "a shelf of plushies"),
    ("game_shelf", "K", "a shelf of game boxes (no text)"), ("ink_shop_counter", "T", "a counter of ink bottles"),
    ("battery_bin", "C", "a bin of glowing batteries"), ("welding_bench", "T", "a welding bench with sparks"),
    ("lantern_maker", "T", "a table of half-made paper lanterns"), ("wood_carving", "T", "a woodcarver's bench with a fox mask"),
    ("cash_counter_sak", "T", "a counter with a lucky cat (beckoning, no text)"), ("kite_stack", "C", "a stack of paper kites")]
P["SAK", "04"] = [
    ("kotatsu", "T", "a kotatsu table with a quilt"), ("futon_stack", "K", "folded futons on a shelf"),
    ("lacquer_cabinet", "K", "a tall lacquered cabinet"), ("zabuton_pair", "C", "two floor cushions"),
    ("tv_stand", "T", "a low TV stand with a game console"), ("plant_shelf_sak", "K", "a shelf of succulents"),
    ("goldfish_bowl", "C", "a goldfish bowl on a stand"), ("onsen_basket", "C", "a basket of bath towels and buckets"),
    ("inn_reception", "T", "a ryokan reception desk"), ("slipper_rack", "K", "a rack of guest slippers"),
    ("tatami_bench", "T", "a tatami bench"), ("folding_screen", "K", "a folding screen with cranes"),
    ("arcade_cab", "K", "an arcade cabinet"), ("dance_pad", "T", "a dance game pad and screen"),
    ("training_bag", "C", "a hanging sandbag"), ("weights_rack", "K", "a rack of light dumbbells"),
    ("guitar_stand", "C", "an electric guitar on a stand"), ("keyboard_stand", "T", "a keyboard on a stand"),
    ("drum_set", "T", "a small taiko drum on a stand"), ("bunk_ladder", "K", "a bunk bed ladder end"),
    ("desk_lamp_sak", "C", "a tall paper floor lamp"), ("wardrobe_sak", "K", "a sliding wardrobe"),
    ("low_dresser", "T", "a low dresser with a mirror"), ("pet_bed", "C", "a round pet bed")]

P["CAP", "01"] = [
    ("diner_counter", "T", "a chrome diner counter with pie"), ("coffee_urn", "T", "a big coffee urn on a counter"),
    ("donut_case", "T", "a glass case of donuts"), ("hot_dog_cart", "T", "a hot dog cart"),
    ("soda_fountain", "K", "a soda fountain machine"), ("pizza_oven", "O", "a brick pizza oven"),
    ("bread_rack_city", "K", "a metal rack of bagels"), ("fridge", "K", "a tall fridge with magnets"),
    ("kitchen_stove", "O", "a city apartment stove with a kettle"), ("lunch_table", "T", "a cafeteria table with trays"),
    ("cereal_shelf", "K", "a shelf of cereal boxes (no text)"), ("milkshake_bar", "T", "a counter with milkshakes"),
    ("popcorn_cart", "T", "a popcorn cart"), ("water_cooler", "C", "an office water cooler"),
    ("deli_case", "T", "a deli case of sandwiches"), ("vending_snacks", "K", "a snack vending machine (no text)"),
    ("pretzel_rack", "T", "a pretzel rack stand"), ("teapot_shelf", "K", "a shelf of mugs"),
    ("booth_table", "T", "a diner booth table"), ("cake_case_city", "T", "a cake case"),
    ("ice_cream_freezer", "T", "an ice cream freezer"), ("espresso_cart", "T", "an espresso cart"),
    ("fruit_stand", "T", "a fruit stand"), ("trash_can_city", "C", "a dented metal trash can")]
P["CAP", "02"] = [
    ("newsroom_desk", "T", "a newsroom desk with a typewriter and papers"), ("monitor_wall", "K", "a wall of glowing monitors"),
    ("evidence_board", "K", "a cork evidence board with string (no text)"), ("filing_cabinet_steel", "K", "a steel filing cabinet"),
    ("police_desk", "T", "a police desk with a lamp"), ("comic_spinner", "C", "a spinner rack of comics"),
    ("lab_bench", "T", "a lab bench with gadgets"), ("tesla_coil", "C", "a crackling Tesla coil"),
    ("blueprint_table", "T", "a drafting table with blueprints"), ("printing_press", "K", "a small printing press"),
    ("radio_set", "T", "a big old radio set"), ("trophy_case_hero", "K", "a trophy case with masks and medals"),
    ("computer_console", "T", "a hero computer console"), ("bookshelf_city", "K", "a modern bookshelf"),
    ("photo_lab", "T", "a darkroom table with photos drying"), ("mail_cart", "T", "a mail cart"),
    ("water_tank_lab", "C", "a bubbling specimen tank"), ("robot_arm", "C", "a robot arm on a base"),
    ("server_rack", "K", "a blinking server rack"), ("globe_city", "C", "a city globe"),
    ("copy_machine", "K", "a copy machine"), ("news_bundles", "T", "bundles of tied newspapers"),
    ("hero_mannequin", "C", "a mannequin in a cape"), ("desk_fan_table", "T", "a desk with a spinning fan")]
P["CAP", "03"] = [
    ("pawn_counter", "T", "a pawn shop counter with trinkets"), ("gadget_shelf", "K", "a shelf of gadgets"),
    ("tool_chest", "K", "a red rolling tool chest"), ("workbench_city", "T", "a workbench with a vice"),
    ("tire_stack", "C", "a stack of tyres"), ("battery_rack", "K", "a rack of glowing batteries"),
    ("costume_rack", "K", "a rack of capes"), ("comic_bins", "T", "long boxes of comics"),
    ("arcade_claw", "K", "a small claw machine"), ("jukebox", "K", "a jukebox"),
    ("display_case_city", "T", "a glass case of collectibles"), ("register_city", "T", "a corner store register"),
    ("magazine_rack", "K", "a magazine rack (no text)"), ("sewing_machine_city", "T", "an industrial sewing machine"),
    ("paint_cans", "C", "stacked paint cans"), ("crate_city", "C", "wooden harbor crates"),
    ("rope_coils", "C", "coils of rope"), ("hardware_bins", "T", "bins of bolts and screws"),
    ("toy_robot_shelf", "K", "a shelf of toy robots"), ("key_cutter", "T", "a key cutting machine"),
    ("tv_stack", "K", "a stack of old TVs"), ("mannequin_suit", "C", "a mannequin in a suit"),
    ("plant_city", "C", "a rubber plant in a pot"), ("cash_safe", "C", "a heavy safe")]
P["CAP", "04"] = [
    ("couch_city", "T", "a comfy couch"), ("tv_console", "T", "a TV on a console with game controllers"),
    ("fridge_apartment", "K", "an apartment fridge"), ("bunk_city", "K", "a metal bunk bed end"),
    ("radiator", "C", "an old radiator"), ("bookcase_apartment", "K", "a bookcase with comics"),
    ("lamp_city", "C", "a floor lamp"), ("dresser_city", "T", "a dresser with a mirror"),
    ("pinball", "K", "a pinball machine"), ("punching_bag", "C", "a punching bag"),
    ("weight_bench", "T", "a weight bench"), ("inn_desk_city", "T", "a hotel front desk with a bell"),
    ("luggage_cart", "C", "a luggage cart"), ("aquarium", "T", "an aquarium on a stand"),
    ("record_shelf", "K", "a shelf of records"), ("armchair_city", "C", "a leather armchair"),
    ("coffee_table", "T", "a coffee table with magazines"), ("closet", "K", "a closet with a cape peeking out"),
    ("ping_pong", "T", "a ping pong table end"), ("plant_shelf_city", "K", "a shelf of plants"),
    ("kitchen_island", "T", "a kitchen island"), ("radio_city", "C", "a vintage radio"),
    ("stool_bar", "C", "two bar stools"), ("trophy_shelf_home", "K", "a shelf of bowling trophies")]

P["TOO", "01"] = [
    ("cartoon_stove", "O", "a bouncy cartoon stove with a pot"), ("pie_window", "T", "a cooling pie on a sill table"),
    ("milk_bottles", "C", "a crate of milk bottles"), ("diner_stools", "T", "a 1950s diner counter"),
    ("jukebox_toon", "K", "a cartoon jukebox"), ("soda_jerk", "T", "a soda fountain counter"),
    ("bubble_bar", "T", "a bar of bubble drinks"), ("cake_toon", "T", "a giant layer cake on a table"),
    ("icebox_toon", "K", "a wobbly icebox"), ("cookie_crate", "C", "a crate of cookies"),
    ("snack_shelf_toon", "K", "a shelf of snack boxes (no text)"), ("popcorn_machine", "T", "a cinema popcorn machine"),
    ("hot_cocoa_pot", "O", "a big pot of cocoa on a stove"), ("donut_tower", "T", "a tower of donuts"),
    ("fridge_toon", "K", "a rounded 1950s fridge"), ("toaster_table", "T", "a table with a jumping toaster"),
    ("cheese_toon", "T", "a big holey cheese"), ("sandwich_table", "T", "a towering sandwich"),
    ("kelp_cupboard", "K", "an undersea kelp cupboard"), ("clam_table", "T", "a giant clam table"),
    ("lemonade_stand", "T", "a lemonade stand"), ("cactus_pot", "C", "a cartoon cactus"),
    ("candy_jars", "T", "jars of candy"), ("watermelon_crate", "C", "a crate of watermelons")]
P["TOO", "02"] = [
    ("animation_desk", "T", "an animation desk with a light table"), ("film_cans", "C", "a stack of film cans"),
    ("projector_toon", "C", "an old film projector"), ("director_chair", "C", "a director's chair (no text)"),
    ("storyboard", "K", "a storyboard wall of blank panels"), ("typewriter_toon", "T", "a cartoon typewriter on a desk"),
    ("mayor_desk", "T", "a mayor's desk with a bouncy lamp"), ("phone_desk", "T", "a desk with a candlestick phone"),
    ("newsreel_camera", "C", "a newsreel camera on a tripod"), ("file_drawers_toon", "K", "wobbly filing drawers"),
    ("bookshelf_toon", "K", "a bendy bookshelf"), ("globe_toon", "C", "a squashy globe"),
    ("blackboard_toon", "K", "a blank blackboard"), ("mail_slots_toon", "K", "post office slots"),
    ("ink_well_toon", "T", "a desk with a giant ink bottle"), ("piano_toon", "K", "an upright piano"),
    ("music_stand", "C", "a music stand"), ("editing_bench", "T", "a film editing bench"),
    ("clapper_table", "T", "a table with a clapperboard (blank)"), ("spotlight", "C", "a studio spotlight"),
    ("safe_toon", "C", "a squat bank safe"), ("teller_window", "T", "a bank teller counter"),
    ("bulletin_toon", "K", "a cork board (no text)"), ("easel_toon", "C", "a painter's easel")]
P["TOO", "03"] = [
    ("gag_shelf", "K", "a shelf of whoopee cushions and joke boxes"), ("anvil_toon", "C", "a cartoon anvil"),
    ("spring_crate", "C", "a blank wooden crate of springs"), ("paint_buckets", "C", "buckets of bright paint"),
    ("spring_machine", "T", "a spring-making machine"), ("foley_table", "T", "a sound effects table with bells and coconuts"),
    ("tool_wall_toon", "K", "a wall of bendy tools"), ("sewing_toon", "T", "a cartoon sewing machine"),
    ("hat_rack_toon", "C", "a rack of silly hats"), ("balloon_stand", "C", "a bunch of balloons"),
    ("candy_counter", "T", "a candy shop counter"), ("toy_chest_toon", "T", "a toy chest"),
    ("gift_shelf_toon", "K", "a gift shop shelf"), ("register_toon", "T", "a cartoon cash register"),
    ("conveyor", "T", "a short conveyor belt with boxes"), ("gears_wall", "K", "a wall of turning gears"),
    ("prop_trunk", "T", "a trunk of stage props"), ("mannequin_toon", "C", "a cartoon mannequin"),
    ("ladder_toon", "C", "a stepladder"), ("rope_pulley", "C", "a stage rope and sandbag"),
    ("pie_launcher", "T", "a cream pie launcher (harmless)"), ("bubble_machine", "T", "a bubble machine"),
    ("glass_case_toon", "T", "a display case"), ("shell_shelf", "K", "an undersea shelf of shells")]
P["TOO", "04"] = [
    ("armchair_toon", "C", "a wobbly armchair"), ("tv_toon", "T", "a cartoon TV with rabbit ears"),
    ("bed_end_toon", "K", "a cartoon bed headboard and shelf"), ("rocking_toon", "C", "a rocking chair"),
    ("radio_toon", "T", "a big cabinet radio"), ("lamp_toon", "C", "a rubbery floor lamp"),
    ("wardrobe_toon", "K", "a wardrobe with a sock sticking out"), ("dresser_toon", "T", "a dresser"),
    ("fishbowl_toon", "C", "a fishbowl"), ("sofa_toon", "T", "a squashy sofa"),
    ("bookshelf_home_toon", "K", "a bookshelf of picture books"), ("inn_desk_toon", "T", "a hotel desk with a bell"),
    ("theater_seats", "T", "two velvet theater seats"), ("ticket_booth", "K", "a ticket booth (no text)"),
    ("hammock", "T", "a hammock"), ("sea_chest", "T", "a sea chest"),
    ("coat_hooks_toon", "K", "a coat stand"), ("table_lamp_toon", "T", "a side table with lamp"),
    ("gramophone", "C", "a gramophone"), ("parlor_table", "T", "a round parlor table with a candle"),
    ("portrait_easel", "C", "an empty portrait easel"), ("grandfather_toon", "K", "a grandfather clock with a face"),
    ("piano_bench", "T", "a piano bench"), ("plant_toon", "C", "a cartoon potted plant with bouncy leaves")]

P["PAN", "01"] = [
    ("clay_oven", "O", "a domed clay oven"), ("amphora_rack", "K", "a rack of amphorae"),
    ("bread_basket_pan", "T", "a woven basket of flatbreads"), ("olive_jars", "C", "large olive jars"),
    ("mooncake_tray", "T", "a tray of mooncakes"), ("tea_set_jade", "T", "a jade tea set on a table"),
    ("feast_table", "T", "a feast table with fruit"), ("honey_jars", "C", "honey jars"),
    ("grain_sacks", "C", "grain sacks"), ("spice_bowls", "T", "a table of spice bowls"),
    ("hearth_norse", "O", "a stone hearth with a cauldron"), ("juice_barrels", "C", "barrels of apple juice"),
    ("fruit_bowl_stand", "T", "a stand with a fruit bowl"), ("steamer_baskets", "T", "stacked bamboo steamer baskets"),
    ("kitchen_shelf_pan", "K", "a shelf of clay pots"), ("pomegranate_crate", "C", "a crate of pomegranates"),
    ("dates_tray", "T", "a tray of dates and figs"), ("cocoa_pot", "O", "a pot of hot cocoa over coals"),
    ("pastry_table", "T", "a table of honey pastries"), ("water_jug_stand", "C", "a water jug on a stand"),
    ("noodle_cart_pan", "T", "a noodle cart"), ("butter_churn_pan", "C", "a butter churn"),
    ("bread_paddle_rack", "K", "a rack of bread paddles"), ("lotus_tea_table", "T", "a lotus tea table")]
P["PAN", "02"] = [
    ("scroll_rack_pan", "K", "a rack of papyrus scrolls"), ("writing_tablet", "T", "a desk with wax tablets"),
    ("star_chart_table", "T", "a table with a star chart"), ("brush_desk", "T", "a calligraphy desk"),
    ("rune_stones", "C", "a stand of blank rune stones"), ("astrolabe", "C", "an astrolabe on a stand"),
    ("codex_shelf", "K", "a shelf of codices"), ("lectern_pan", "T", "a marble lectern"),
    ("map_mosaic", "T", "a table with a tile map"), ("ink_stone", "T", "a low table with an ink stone"),
    ("loom_pan", "K", "a tall loom"), ("abacus_table", "T", "a table with an abacus"),
    ("telescope_pan", "C", "a brass telescope"), ("archive_chest", "T", "an archive chest"),
    ("lamp_oil", "C", "an oil lamp on a tall stand"), ("bookcase_marble", "K", "a marble bookcase"),
    ("water_clock", "C", "a water clock"), ("harp_stand", "C", "a harp"),
    ("teaching_bench", "T", "a stone bench with tablets"), ("scale_table", "T", "a table with balance scales"),
    ("sundial_stand", "C", "a sundial on a stand"), ("drum_stand_pan", "C", "a hand drum on a stand"),
    ("tapestry_frame", "K", "a tapestry on a frame (no symbols)"), ("pen_case_table", "T", "a table with reed pens")]
P["PAN", "03"] = [
    ("potters_wheel", "T", "a potter's wheel"), ("kiln", "O", "a small pottery kiln"),
    ("rune_forge", "O", "a forge with glowing coals"), ("anvil_pan", "C", "an anvil"),
    ("weaving_loom", "K", "a weaving loom with cloth"), ("dye_vats", "T", "dye vats"),
    ("feather_stand", "C", "a stand of bright feathers"), ("jewelry_case", "T", "a jewelry case"),
    ("basket_wall", "K", "a wall of baskets"), ("cloth_bolts_pan", "K", "a shelf of cloth bolts"),
    ("shield_rack_wood", "K", "a rack of wooden shields"), ("ship_model", "T", "a table with a ship model"),
    ("net_stand", "C", "a fishing net on a stand"), ("lantern_stall", "T", "a lantern stall"),
    ("pot_display", "T", "a display of painted pots"), ("bead_table", "T", "a bead-making table"),
    ("leather_stand", "C", "a leather hide on a frame"), ("glass_blowing", "T", "a glass-blowing bench"),
    ("tool_rack_pan", "K", "a tool rack"), ("market_counter_pan", "T", "a market counter"),
    ("rope_spools", "C", "rope spools"), ("bowl_shelf", "K", "a shelf of carved bowls"),
    ("cart_wheel", "C", "a cart wheel against a post"), ("ink_counter_pan", "T", "an ink shop counter")]
P["PAN", "04"] = [
    ("couch_pan", "T", "a cushioned reclining couch"), ("brazier", "C", "a bronze brazier"),
    ("chest_pan", "T", "a painted chest"), ("sleeping_mat", "T", "a rolled sleeping mat"),
    ("fur_bed_end", "K", "a fur-covered bed end"), ("lyre_stand", "C", "a lyre on a stand"),
    ("game_board_pan", "T", "a board game table with a plain grid board"), ("plant_urn", "C", "a plant in an urn"),
    ("long_table", "T", "a longhall table"), ("hearth_home_pan", "O", "a home hearth"),
    ("water_basin", "C", "a water basin"), ("screen_pan", "K", "a painted folding screen (landscapes)"),
    ("lantern_pan", "C", "a hanging lantern on a stand"), ("cabinet_jade", "K", "a jade cabinet"),
    ("ball_rack", "K", "a rack of rubber balls"), ("hostel_bunk", "K", "a hostel bunk end"),
    ("guest_desk_pan", "T", "an inn desk"), ("rug_roll", "C", "rolled rugs"),
    ("cushion_pile", "C", "a pile of cushions"), ("wardrobe_pan", "K", "a carved wardrobe"),
    ("tea_table_pan", "T", "a tea table"), ("drum_pan", "C", "a big drum"),
    ("hammock_pan", "T", "a hammock"), ("shell_table", "T", "a table with shells")]

P["RES", "01"] = [
    ("pixel_oven", "O", "an 8-bit oven"), ("mushroom_stove", "O", "a mushroom-shaped stove"),
    ("potion_fridge", "K", "a fridge of red and blue potions"), ("health_heart_case", "T", "a case of heart-shaped snacks"),
    ("pizza_box_stack", "C", "a stack of pizza boxes (no text)"), ("energy_drink_machine", "K", "a drink machine (no text)"),
    ("block_table_food", "T", "a block table with food"), ("cake_8bit", "T", "an 8-bit cake"),
    ("fruit_crate_pixel", "C", "a crate of pixel apples"), ("noodle_bowl_counter", "T", "a counter with noodle bowls"),
    ("snack_bar", "T", "a snack bar"), ("candy_dispenser", "C", "a candy dispenser"),
    ("pit_stop_cooler", "T", "a racing cooler"), ("coin_cookie_jar", "T", "a jar of coin cookies"),
    ("mushroom_pantry", "K", "a pantry of mushrooms"), ("pixel_sink", "T", "a pixel sink"),
    ("grill_block", "O", "a block grill"), ("milk_block", "C", "a milk bucket"),
    ("bread_block", "T", "a table of blocky bread"), ("arcade_cafe", "T", "an arcade café table"),
    ("smoothie_bar", "T", "a smoothie bar"), ("kitchen_shelf_pixel", "K", "a pixel kitchen shelf"),
    ("vending_8bit", "K", "an 8-bit vending machine"), ("lunch_box_table", "T", "a lunch box table")]
P["RES", "02"] = [
    ("save_terminal", "K", "a save point terminal"), ("quest_board", "K", "a quest board (blank notes)"),
    ("pixel_desk", "T", "a pixel desk with a computer"), ("tutorial_board", "K", "a blank chalkboard"),
    ("bug_jar_shelf", "K", "a shelf of jars of glowing bugs"), ("blueprint_block", "T", "a blueprint table"),
    ("map_8bit", "T", "a table with a pixel map"), ("options_switches", "K", "a wall of big switches"),
    ("trophy_8bit", "K", "a shelf of pixel trophies"), ("bookshelf_8bit", "K", "an 8-bit bookshelf"),
    ("globe_8bit", "C", "a pixel globe"), ("terminal_desk", "T", "a desk with a green terminal"),
    ("printer_8bit", "K", "a dot-matrix printer"), ("cartridge_shelf", "K", "a shelf of game cartridges (no text)"),
    ("controller_display", "T", "a display of controllers"), ("lamp_8bit", "C", "a pixel lamp"),
    ("lever_desk", "T", "a desk with levers"), ("chest_desk", "T", "a desk with a small chest"),
    ("crystal_lamp", "C", "a glowing crystal lamp"), ("speech_bubble_stand", "C", "a blank speech-bubble sign"),
    ("block_bench", "T", "a block bench"), ("radar_screen", "K", "a radar screen"),
    ("file_blocks", "K", "a cabinet of drawers"), ("pixel_plant", "C", "a pixel plant")]
P["RES", "03"] = [
    ("crafting_table", "T", "a block crafting table"), ("furnace_block", "O", "a block furnace"),
    ("anvil_block", "C", "a block anvil"), ("tire_stack_race", "C", "a stack of racing tyres"),
    ("tool_chest_race", "K", "a racing tool chest"), ("engine_lift", "T", "an engine on a lift"),
    ("prize_shelf", "K", "a prize shelf of plushies"), ("claw_mini", "K", "a mini claw machine"),
    ("chest_display", "T", "open and closed treasure chests"), ("key_rack", "K", "a rack of keys"),
    ("potion_counter", "T", "a potion counter"), ("item_shelf", "K", "an item shop shelf"),
    ("pickaxe_rack", "K", "a pickaxe rack"), ("ore_cart", "T", "a cart of ore"),
    ("paint_spray_bench", "T", "a paint spray bench"), ("flag_stand", "C", "a checkered flag stand"),
    ("ticket_counter_arcade", "T", "a ticket counter"), ("token_machine", "K", "a token machine"),
    ("mushroom_crates", "C", "crates of mushrooms"), ("brick_stack", "C", "a stack of bricks"),
    ("pipe_parts", "T", "a bench of pipe parts"), ("gem_case", "T", "a gem case"),
    ("lockbox_wall", "K", "a wall of lockboxes"), ("cash_register_8bit", "T", "an 8-bit register")]
P["RES", "04"] = [
    ("pixel_bed_end", "K", "a pixel bed end"), ("game_console_tv", "T", "a TV with a game console"),
    ("beanbag", "C", "a beanbag"), ("arcade_home", "K", "a home arcade cabinet"),
    ("mushroom_lamp", "C", "a mushroom lamp"), ("block_wardrobe", "K", "a block wardrobe"),
    ("rug_8bit", "T", "a pixel rug with a chest"), ("inn_counter_8bit", "T", "an inn counter"),
    ("racing_sim", "T", "a racing seat simulator"), ("dance_machine", "K", "a dance machine"),
    ("pinball_8bit", "K", "a pinball machine"), ("plushie_pile", "C", "a pile of plushies"),
    ("bookcase_home_8bit", "K", "a bookcase"), ("block_chair", "C", "a block chair"),
    ("couch_8bit", "T", "a pixel couch"), ("fish_tank_8bit", "T", "a pixel fish tank"),
    ("trophy_case_home", "K", "a trophy case"), ("lamp_cube", "C", "a cube lamp"),
    ("desk_home_8bit", "T", "a home desk"), ("cat_tree", "C", "a cat tree"),
    ("hammock_8bit", "T", "a hammock"), ("guitar_8bit", "C", "a guitar"),
    ("dresser_8bit", "T", "a dresser"), ("plant_block", "C", "a block plant")]

P["HOL", "01"] = [
    ("wood_stove", "O", "a cast-iron wood stove"), ("diner_counter_hol", "T", "a roadside diner counter with pie"),
    ("pie_case_hol", "T", "a pie case"), ("coffee_pot_stove", "O", "a stove with a coffee pot"),
    ("fridge_hol", "K", "a fridge"), ("smokehouse_rack", "K", "a rack of hanging fish"),
    ("berry_crates", "C", "crates of berries"), ("pancake_griddle", "O", "a pancake griddle"),
    ("maple_barrels", "C", "maple syrup barrels"), ("jar_shelf_hol", "K", "a shelf of preserves"),
    ("booth_hol", "T", "a diner booth"), ("fish_counter", "T", "a fish market counter on ice"),
    ("bread_shelf_hol", "K", "a bakery shelf of rye loaves"), ("soup_cauldron", "O", "a soup cauldron"),
    ("tea_kettle_table", "T", "a table with a tea kettle"), ("cocoa_mugs", "T", "a tray of cocoa mugs"),
    ("apple_press", "T", "a cider press"), ("pumpkin_pile", "C", "a pile of pumpkins"),
    ("kitchen_dresser_hol", "K", "a plaid kitchen dresser"), ("ice_chest", "T", "an ice chest"),
    ("milk_crate_hol", "C", "a milk crate"), ("donut_hol", "T", "a donut case"),
    ("herb_rack_hol", "K", "a herb drying rack"), ("lantern_table_hol", "T", "a table with a lantern")]
P["HOL", "02"] = [
    ("ranger_desk", "T", "a ranger desk with a radio"), ("map_wall", "K", "a wall map of the woods (no text)"),
    ("sighting_board", "K", "a board of blurry photos"), ("specimen_jars", "K", "a shelf of specimen jars"),
    ("radio_console", "T", "a radio console"), ("telescope_hol", "C", "a telescope"),
    ("lab_table_hol", "T", "a lab table with a sparking machine"), ("lightning_rod", "C", "a lightning rod model"),
    ("bookshelf_gothic", "K", "a gothic bookshelf"), ("candelabra", "C", "a candelabra"),
    ("writing_desk_hol", "T", "a writing desk with a lamp"), ("tape_recorder", "T", "a reel-to-reel recorder"),
    ("weather_station", "K", "weather instruments"), ("trail_camera", "C", "a trail camera on a tripod"),
    ("filing_hol", "K", "a filing cabinet"), ("mail_desk_hol", "T", "a post office counter"),
    ("chalkboard_hol", "K", "a chalkboard (blank)"), ("globe_hol", "C", "a globe"),
    ("microscope_table", "T", "a microscope table"), ("cast_shelf", "K", "a shelf of footprint casts"),
    ("lantern_hol", "C", "a lantern stand"), ("periscope", "C", "a periscope"),
    ("typewriter_hol", "T", "a typewriter desk"), ("crate_research", "T", "a research crate")]
P["HOL", "03"] = [
    ("saw_bench", "T", "a sawhorse bench"), ("oar_rack", "K", "a rack of oars and paddles"),
    ("net_mending", "T", "a net-mending table"), ("lobster_traps", "C", "lobster traps"),
    ("lure_case", "T", "a fishing lure case"), ("rod_rack", "K", "a fishing rod rack"),
    ("lumber_stack", "C", "a lumber stack"), ("tool_wall_hol", "K", "a tool wall"),
    ("general_counter", "T", "a general store counter"), ("canned_shelf", "K", "a shelf of canned goods (no text)"),
    ("barrel_hol", "C", "a barrel"), ("lantern_shelf", "K", "a shelf of lanterns"),
    ("snowshoe_wall", "K", "snowshoes on the wall"), ("candle_making", "T", "a candle-making table"),
    ("boat_motor", "C", "a boat motor on a stand"), ("rope_hol", "C", "coils of rope"),
    ("souvenir_shelf", "K", "a shelf of cryptid plush toys"), ("register_hol", "T", "an old register"),
    ("blanket_stack", "T", "a stack of wool blankets"), ("woodcarving_hol", "T", "a woodcarving bench"),
    ("bait_bucket", "C", "a bucket"), ("buoy_pile", "C", "buoys"),
    ("seed_barrel", "C", "seed barrels"), ("work_lamp", "C", "a work lamp")]
P["HOL", "04"] = [
    ("bunk_cabin", "K", "a log bunk bed end"), ("rocking_hol", "C", "a rocking chair with plaid blanket"),
    ("fireplace_stone", "O", "a stone fireplace"), ("scarf_rack", "K", "a coat rack of scarves"),
    ("quilt_chest_hol", "T", "a quilt chest"), ("armchair_gothic", "C", "a gothic armchair"),
    ("canopy_end", "K", "a canopy bed end"), ("inn_desk_hol", "T", "an inn check-in desk"),
    ("pool_table_end", "T", "a pool table end"), ("game_shelf_hol", "K", "a board game shelf"),
    ("record_hol", "C", "a record player"), ("sofa_plaid", "T", "a plaid sofa"),
    ("bookcase_cabin", "K", "a cabin bookcase"), ("dresser_hol", "T", "a dresser"),
    ("ballroom_piano", "K", "a grand piano end"), ("chandelier_stand", "C", "a candle stand"),
    ("wash_basin_hol", "T", "a wash basin"), ("trunk_hol", "T", "a steamer trunk"),
    ("snow_boots", "C", "boots and a boot rack"), ("plant_hol", "C", "a fern in a pot"),
    ("bell_rope", "C", "a bell rope"), ("music_box_hol", "T", "a music box table"),
    ("wardrobe_hol", "K", "a wardrobe"), ("cradle_hol", "T", "a cradle")]

STYLE = ("Detailed high-resolution pixel art prop sheet for a top-down monster-collecting RPG in the style of the Game Boy Advance / DS era, "
         "matching the Taleborn creature sprites. Seen from the classic high top-down 3/4 overhead camera (you see the top of each piece and a little of its front). "
         "Rich but limited palette, crisp dark outlines, 3-4 step shading, no text, no letters, no numbers, no characters. "
         "LAYOUT: a wide image (3 : 2) split into an even grid of 6 columns and 4 rows (24 equal square cells) on a plain WHITE background, "
         "with a thin white gap between cells. Cells are read left to right, top to bottom. Each cell holds ONE piece of furniture or one prop, "
         "standing on the bottom edge of its cell, filling most of it, and never touching or crossing into another cell. No floor, no shadow on the ground, no wall behind it. "
         "Every piece is different: different shape, size and colour, so a room can use them side by side without anything looking repeated.")


def build():
    sheets, md = [], []
    md.append("# Taleborn: more furniture for inside the houses\n")
    md.append("Courtnee asked for more props inside the houses (2026-12-03): rooms repeated the same oven, desk and bookshelf. "
              "The game now mixes every prop it has into each room by what the building is for, and these 28 sheets give every realm "
              "24 more pieces in each of four kinds of room. Paste the Style Lock from WORLD_ART_PROMPTS.md once at the start of a chat, "
              "then one prompt per image.\n")
    md.append("**How to send them:** one sheet per image, saved with its ID as the file name (for example `TILE-SAK-PROPS-01.png`), into the Drive folder as usual. "
              "Claude saves each to `assets/tiles/props/`, runs `python3 -I tools/cut_props.py` and `python3 tools/build_art_manifest.py`, and the rooms pick them up right away.\n")
    md.append("**Order:** Prologue and Sakuraden first (players see them first), then Capeworth, Toonvale, Pantheos, Respawn Reach and Hollowmere. "
              "The Midnight Marquee's rooms use the Sakuraden pieces until it gets its own.\n")
    for code, (rname, look, colours) in REALM.items():
        md.append(f"\n## {rname}\n")
        for n, (tname, themes) in THEMES.items():
            sid = f"TILE-{code}-PROPS-{n}"
            props = P[code, n]
            assert len(props) == 24, (code, n, len(props))
            assert len({p[0] for p in props}) == 24, (code, n)
            cells = " ".join(f"({i + 1}) {d}" for i, (_, _, d) in enumerate(props))
            prompt = f"{STYLE} Realm: {rname} ({look}). Realm colours: {colours}. Room kind: {tname.lower()}. Cells: {cells}."
            md.append(f"**{sid}: {rname}, {tname.lower()}**  \nFinal size: 6 x 4 cells of 128 x 128 (sheet 768 x 512). File: `assets/tiles/props/{sid}.png`\n")
            md.append("```\n" + prompt + "\n```\n")
            sheets.append({"id": sid, "realm": code, "themes": themes,
                           "props": [{"name": nm, "slot": sl, "col": i % 6, "row": i // 6} for i, (nm, sl, _) in enumerate(props)]})
    return sheets, "\n".join(md)


def main():
    sheets, md = build()
    with open(os.path.join(HERE, "interior_props.json"), "w", encoding="utf-8") as f:
        json.dump(sheets, f, indent=1)
    out = sys.argv[1] if len(sys.argv) > 1 else ("/mnt/project-files/art/interior_props_prompts.md" if os.path.isdir("/mnt/project-files/art") else "interior_props_prompts.md")
    with open(out, "w", encoding="utf-8") as f:
        f.write(md)
    # the game reads the catalog from a small script next to art.js
    js = "// Generated by tools/interior_props_pack.py: ChatGPT prop sheets TILE-<REALM>-PROPS-0N (see art.js dressRoom). Do not edit by hand.\n"
    js += "window.TB = window.TB || {};\nTB.PROP_SHEETS = " + json.dumps([{"id": s["id"], "realm": s["realm"], "themes": s["themes"],
                                                                        "props": [[p["name"], p["slot"]] for p in s["props"]]} for s in sheets]) + ";\n"
    with open(os.path.join(ROOT, "game", "js", "art_props.js"), "w", encoding="utf-8") as f:
        f.write(js)
    print(len(sheets), "sheets,", sum(len(s["props"]) for s in sheets), "props ->", out)


if __name__ == "__main__":
    main()
