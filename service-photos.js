/* AutoVivo — service photos (Dec 2026)
   Every photo comes from a real AutoVivo job (photo shoots + stills pulled from job videos).
   Files live in Photos/services/<scene>-{480,800}.webp and <scene>-800.jpg.
   photoFor(service, index) picks the best-matching scene for a service. When nothing
   specific matches, it rotates through the category's pool so a row never repeats one photo. */
(function () {
  var BASE = 'Photos/services/';

  // Specific matches first (by service name). First rule that matches wins.
  var RULES = [
    [/mirror/i, 'mirror'],
    [/hood latch/i, 'vehicle-inspection'],
    [/bronze|silver|gold|package/i, 'maintenance-setup'],
    [/km service/i, 'maintenance-setup'],
    [/oil change/i, 'oil-change'],
    [/light on|warning light|dashboard/i, 'steering'],
    [/check engine|diagnos|ecu|tuning/i, 'diagnostic-laptop'],
    [/pre-purchase|used car/i, 'vehicle-inspection'],
    [/leak|exhaust|transmission|smoke|burning/i, 'undercarriage'],
    [/coolant|radiator|water pump|thermostat|overheat|cooling|fluid/i, 'fluid-check'],
    [/steering/i, 'steering'],
    [/battery|boost|won.t start|won.t crank/i, 'battery'],
    [/alternator|charging|starter|electrical/i, 'electrical'],
    [/spark|ignition|misfir|rough|tune-up|stall/i, 'ignition'],
    [/air filter|cold air|intake|egr|oxygen/i, 'air-intake'],
    [/cabin|carplay|android|stereo|audio|speaker|subwoofer|camera|dash cam|remote start|key fob|ac not|heater|power locks/i, 'infotainment'],
    [/belt|timing|knock|tick|noise|gasket|valve|mount/i, 'tech-belt'],
    [/headlight|bulb|lights|lighting/i, 'tech-headlight'],
    [/wiper|windshield|horn/i, 'windshield'],
    [/tire|wheel|hub|suspension|lift kit|lowering|shaking|vibrat|rotation/i, 'jack-lift'],
    [/brake|abs|caliper|rotor/i, 'jack-lift'],
    [/door|window|trunk|tailgate|handle|hinge|latch|lock/i, 'door-panel']
  ];

  // Category pools: used to vary photos inside a category
  var POOLS = {
    'Popular':               ['engine-bay', 'tech-outside', 'tech-engine', 'oil-change'],
    'Packages':              ['maintenance-setup', 'oil-change', 'vehicle-inspection'],
    'Scheduled Maintenance': ['maintenance-setup', 'oil-change', 'fluid-check', 'engine-bay', 'tech-outside'],
    'Diagnosis & Testing':   ['diagnostic-car', 'diagnostic-laptop', 'vehicle-inspection', 'tech-engine'],
    'Brakes':                ['jack-lift', 'tech-wide', 'undercarriage', 'tech-outside'],
    'Car Buying':            ['vehicle-inspection', 'diagnostic-car'],
    'Electrical & Lights':   ['electrical', 'battery', 'tech-headlight', 'diagnostic-laptop'],
    'Engine':                ['engine-acura', 'tech-engine', 'tech-outside', 'engine-bay', 'tech-belt'],
    'Performance':           ['tech-wide', 'infotainment', 'air-intake', 'tech-engine'],
    'Doors':                 ['door-panel', 'mirror']
  };

  // One cover photo per category (for the category tiles)
  var COVERS = {
    'All': 'tech-outside', 'Popular': 'oil-change', 'Packages': 'maintenance-setup',
    'Scheduled Maintenance': 'fluid-check', 'Diagnosis & Testing': 'diagnostic-laptop',
    'Brakes': 'jack-lift', 'Car Buying': 'vehicle-inspection', 'Electrical & Lights': 'battery',
    'Engine': 'engine-acura', 'Performance': 'tech-wide', 'Doors': 'mirror', 'Promo': 'maintenance-setup'
  };

  // Short, honest alt text for each scene
  var ALT = {
    'oil-change': 'Technician pouring fresh engine oil',
    'fluid-check': 'Coolant reservoir and engine fluids under the hood',
    'engine-bay': 'Technician checking a Honda engine bay',
    'vehicle-inspection': 'Car with the hood open for inspection',
    'jack-lift': 'Floor jack lifting a car for service',
    'maintenance-setup': 'Car set up for maintenance with jack and drain pan',
    'battery': 'Technician working on a car battery',
    'air-intake': 'Engine air intake and filter housing',
    'ignition': 'Engine top with ignition components exposed',
    'engine-acura': 'Acura engine bay during service',
    'electrical': 'Technician reaching into the engine bay',
    'windshield': 'Front windshield and hood of a car',
    'tech-headlight': 'Technician working beside the headlight',
    'tech-engine': 'AutoVivo technician working on an engine',
    'tech-wide': 'Technician servicing a car in a parking lot',
    'tech-belt': 'Technician removing engine bay trim',
    'infotainment': 'Setting up a car touchscreen',
    'steering': 'Steering wheel and dashboard',
    'mirror': 'Newly replaced side mirror',
    'door-panel': 'Side mirror and door of a white car',
    'undercarriage': 'Technician working under a car',
    'diagnostic-laptop': 'Technician running a computer diagnostic',
    'diagnostic-car': 'Diagnostic laptop connected inside a car',
    'tech-outside': 'Technician working under the hood outdoors'
  };

  // Close substitutes, used so the same photo never sits next to itself in the grid
  var NEAR = {
    'jack-lift': ['tech-wide', 'undercarriage', 'tech-outside'],
    'maintenance-setup': ['vehicle-inspection', 'fluid-check', 'oil-change'],
    'oil-change': ['fluid-check', 'engine-bay', 'maintenance-setup'],
    'fluid-check': ['oil-change', 'engine-bay', 'undercarriage'],
    'diagnostic-laptop': ['diagnostic-car', 'tech-engine', 'steering'],
    'diagnostic-car': ['diagnostic-laptop', 'tech-engine'],
    'tech-belt': ['tech-engine', 'engine-acura', 'tech-outside', 'ignition'],
    'undercarriage': ['jack-lift', 'tech-outside', 'fluid-check'],
    'infotainment': ['steering', 'diagnostic-car'],
    'steering': ['infotainment', 'diagnostic-laptop'],
    'battery': ['electrical', 'tech-engine'],
    'electrical': ['battery', 'diagnostic-laptop', 'tech-engine'],
    'door-panel': ['mirror', 'windshield'],
    'mirror': ['door-panel'],
    'vehicle-inspection': ['diagnostic-car', 'engine-bay', 'maintenance-setup'],
    'tech-headlight': ['tech-wide', 'electrical'],
    'ignition': ['engine-acura', 'tech-belt'],
    'air-intake': ['engine-acura', 'tech-engine'],
    'windshield': ['tech-headlight', 'door-panel'],
    'engine-acura': ['tech-engine', 'engine-bay'],
    'engine-bay': ['engine-acura', 'tech-outside'],
    'tech-engine': ['tech-outside', 'tech-belt'],
    'tech-wide': ['tech-engine', 'tech-headlight'],
    'tech-outside': ['tech-engine', 'tech-wide']
  };

  function scene(svc, index, avoid) {
    var name = svc.name || '', first = null;
    for (var i = 0; i < RULES.length; i++) if (RULES[i][0].test(name)) { first = RULES[i][1]; break; }
    var pool = POOLS[svc.cat] || ['tech-outside'];
    if (!first) first = pool[(index || 0) % pool.length];
    if (!avoid || avoid.indexOf(first) < 0) return first;
    var options = (NEAR[first] || []).concat(pool);
    for (var j = 0; j < options.length; j++) if (avoid.indexOf(options[j]) < 0) return options[j];
    return first;
  }

  function urls(key) {
    return {
      key: key,
      sm: BASE + key + '-480.webp',
      md: BASE + key + '-800.webp',
      jpg: BASE + key + '-800.jpg',
      alt: ALT[key] || 'AutoVivo service photo'
    };
  }

  // <picture> markup. sizes: CSS width hint for the browser.
  function picture(p, sizes, eager) {
    return '<picture>' +
      '<source type="image/webp" srcset="' + p.sm + ' 480w, ' + p.md + ' 800w" sizes="' + (sizes || '50vw') + '">' +
      '<img src="' + p.jpg + '" width="800" height="600" alt="' + p.alt + '"' +
      (eager ? ' fetchpriority="high"' : ' loading="lazy"') + ' decoding="async">' +
      '</picture>';
  }

  window.AVPhotos = {
    // avoid: scene keys already shown just before this card
    forService: function (svc, index, avoid) { return urls(scene(svc, index, avoid)); },
    forCategory: function (cat) { return urls(COVERS[cat] || 'tech-outside'); },
    picture: picture
  };
})();
