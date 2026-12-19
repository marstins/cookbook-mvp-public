(function () {
  "use strict";

  window.App = window.App || {};

  var ORIGIN_FLAGS = {
    american: "🇺🇸",
    italian: "🇮🇹",
    mexican: "🇲🇽",
    indian: "🇮🇳",
    canadian: "🇨🇦",
    australian: "🇦🇺",
    french: "🇫🇷",
    chinese: "🇨🇳",
    greek: "🇬🇷",
    english: "🏴󠁧󠁢󠁥󠁮󠁧󠁿",
    thai: "🇹🇭",
    german: "🇩🇪",
    spanish: "🇪🇸",
    japanese: "🇯🇵",
    moroccan: "🇲🇦",
    irish: "🇮🇪",
    new_zealand: "🇳🇿",
    scottish: "🏴󠁧󠁢󠁳󠁣󠁴󠁿",
    russian: "🇷🇺",
    vietnamese: "🇻🇳",
    swedish: "🇸🇪",
    portuguese: "🇵🇹",
    korean: "🇰🇷",
    brazilian: "🇧🇷",
    lebanese: "🇱🇧",
    welsh: "🏴󠁧󠁢󠁷󠁬󠁳󠁿",
    puerto_rican: "🇵🇷",
  };

  function getFlag(origin) {
    if (!origin) return "";
    return ORIGIN_FLAGS[String(origin).toLowerCase()] || "";
  }

  function formatLabel(origin) {
    var flag = getFlag(origin);
    if (!flag) return "";
    var name = String(origin)
      .replace(/_/g, " ")
      .replace(/\b\w/g, function (c) {
        return c.toUpperCase();
      });
    return flag + " " + name;
  }

  App.originFlags = {
    MAP: ORIGIN_FLAGS,
    getFlag: getFlag,
    formatLabel: formatLabel,
  };
})();
