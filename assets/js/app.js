(function () {
  "use strict";

  var STATES = [
    ["AL", "Alabama"], ["AK", "Alaska"], ["AZ", "Arizona"], ["AR", "Arkansas"], ["CA", "California"],
    ["CO", "Colorado"], ["CT", "Connecticut"], ["DE", "Delaware"], ["DC", "District of Columbia"],
    ["FL", "Florida"], ["GA", "Georgia"], ["HI", "Hawaii"], ["ID", "Idaho"], ["IL", "Illinois"],
    ["IN", "Indiana"], ["IA", "Iowa"], ["KS", "Kansas"], ["KY", "Kentucky"], ["LA", "Louisiana"],
    ["ME", "Maine"], ["MD", "Maryland"], ["MA", "Massachusetts"], ["MI", "Michigan"], ["MN", "Minnesota"],
    ["MS", "Mississippi"], ["MO", "Missouri"], ["MT", "Montana"], ["NE", "Nebraska"], ["NV", "Nevada"],
    ["NH", "New Hampshire"], ["NJ", "New Jersey"], ["NM", "New Mexico"], ["NY", "New York"],
    ["NC", "North Carolina"], ["ND", "North Dakota"], ["OH", "Ohio"], ["OK", "Oklahoma"], ["OR", "Oregon"],
    ["PA", "Pennsylvania"], ["RI", "Rhode Island"], ["SC", "South Carolina"], ["SD", "South Dakota"],
    ["TN", "Tennessee"], ["TX", "Texas"], ["UT", "Utah"], ["VT", "Vermont"], ["VA", "Virginia"],
    ["WA", "Washington"], ["WV", "West Virginia"], ["WI", "Wisconsin"], ["WY", "Wyoming"], ["PR", "Puerto Rico"]
  ];
  var MONTHS = ["January", "February", "March", "April", "May", "June", "July",
    "August", "September", "October", "November", "December"];

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  var NETLIFY_FORM = "agent-information-update";
  var form = $("#agentForm");
  var cfg = window.AEF_CONFIG || {};

  /* ---------- Populate selects ---------- */
  $$(".state-select").forEach(function (sel) {
    sel.insertAdjacentHTML("beforeend", '<option value="">Select</option>');
    STATES.forEach(function (s) {
      var o = document.createElement("option");
      o.value = s[0];
      o.textContent = s[1];
      sel.appendChild(o);
    });
  });

  var monthSel = $("#birthMonth");
  var daySel = $("#birthDay");
  MONTHS.forEach(function (m, i) {
    var o = document.createElement("option");
    o.value = String(i + 1);
    o.textContent = m;
    monthSel.appendChild(o);
  });
  function fillDays() {
    var month = parseInt(monthSel.value, 10);
    var max = month ? new Date(2024, month, 0).getDate() : 31; // 2024 is a leap year, so Feb 29 is allowed
    var current = daySel.value;
    daySel.innerHTML = '<option value="">Day</option>';
    for (var d = 1; d <= max; d++) {
      var o = document.createElement("option");
      o.value = String(d);
      o.textContent = d;
      daySel.appendChild(o);
    }
    if (current && parseInt(current, 10) <= max) daySel.value = current;
  }
  monthSel.addEventListener("change", fillDays);
  fillDays();

  $("#year").textContent = new Date().getFullYear();

  /* ---------- Business address same as home ---------- */
  var sameAsHome = $("#sameAsHome");
  var bizMap = {
    businessAddress: "homeAddress",
    businessCity: "homeCity",
    businessState: "homeState",
    businessZip: "homeZip"
  };
  function syncBusiness() {
    var on = sameAsHome.checked;
    Object.keys(bizMap).forEach(function (biz) {
      var el = form.elements[biz];
      if (on) el.value = form.elements[bizMap[biz]].value;
      el.readOnly = on;
      el.disabled = on && el.tagName === "SELECT"; // selects can't be readonly
      el.closest(".field").classList.toggle("is-disabled", on);
      if (on) clearError(el);
    });
  }
  sameAsHome.addEventListener("change", syncBusiness);
  Object.keys(bizMap).forEach(function (biz) {
    form.elements[bizMap[biz]].addEventListener("input", function () { if (sameAsHome.checked) syncBusiness(); });
    form.elements[bizMap[biz]].addEventListener("change", function () { if (sameAsHome.checked) syncBusiness(); });
  });

  /* ---------- Spouse / partner ---------- */
  var partnerFields = $("#partnerFields");
  $$('input[name="maritalStatus"]').forEach(function (r) {
    r.addEventListener("change", function () {
      partnerFields.hidden = !(r.checked && r.value !== "Single");
      updateProgress();
    });
  });

  /* ---------- Children ---------- */
  var childrenFields = $("#childrenFields");
  var childrenList = $("#childrenList");
  var childTpl = $("#childTpl");

  function renumberChildren() {
    var kids = $$(".child", childrenList);
    kids.forEach(function (c, i) {
      $(".child__title", c).textContent = "Child " + (i + 1);
      $(".child__remove", c).hidden = kids.length === 1;
      var n = $(".child__name", c), b = $(".child__birthday", c);
      n.id = "childName" + i; b.id = "childBirthday" + i;
      n.previousElementSibling.setAttribute("for", n.id);
      b.previousElementSibling.setAttribute("for", b.id);
    });
  }
  function addChild(focus) {
    var node = childTpl.content.firstElementChild.cloneNode(true);
    $(".child__remove", node).addEventListener("click", function () {
      node.remove();
      renumberChildren();
      updateProgress();
    });
    childrenList.appendChild(node);
    renumberChildren();
    if (focus) $(".child__name", node).focus();
  }
  $("#addChild").addEventListener("click", function () { addChild(true); });
  $$('input[name="hasChildren"]').forEach(function (r) {
    r.addEventListener("change", function () {
      var yes = r.checked && r.value === "Yes";
      childrenFields.hidden = !yes;
      if (yes && !childrenList.children.length) addChild(false);
      updateProgress();
    });
  });

  /* ---------- Validation ---------- */
  function isVisible(el) {
    return !!(el.offsetWidth || el.offsetHeight || el.getClientRects().length) && !el.closest("[hidden]");
  }
  function fieldWrap(el) {
    return el.closest(".field") || el.parentElement;
  }
  function setError(el, msg) {
    var target = el.type === "radio" ? el.closest(".choices") : el;
    target.classList.add("is-invalid");
    target.setAttribute && target.setAttribute("aria-invalid", "true");
    var wrap = fieldWrap(el);
    var m = $(".field-msg", wrap);
    if (!m) {
      m = document.createElement("p");
      m.className = "field-msg";
      wrap.appendChild(m);
    }
    m.textContent = msg;
  }
  function clearError(el) {
    var target = el.type === "radio" ? el.closest(".choices") : el;
    target.classList.remove("is-invalid");
    target.removeAttribute && target.removeAttribute("aria-invalid");
    var m = $(".field-msg", fieldWrap(el));
    if (m) m.remove();
  }

  function digits(v) { return (v || "").replace(/\D/g, ""); }

  function checkField(el) {
    if (el.disabled || el.readOnly && sameAsHome.checked && bizMap[el.name]) return true;
    if (!isVisible(el) && el.type !== "radio") return true;
    var v = (el.value || "").trim();
    var required = el.required || el.hasAttribute("data-required-when-visible");

    if (el.type === "radio") {
      var group = form.elements[el.name];
      var any = Array.prototype.some.call(group, function (r) { return r.checked; });
      if (el.required && !any) { setError(el, "Please choose an option."); return false; }
      clearError(el);
      return true;
    }
    if (required && !v) { setError(el, "This field is required."); return false; }
    if (v) {
      if (el.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) {
        setError(el, "Please enter a valid email address."); return false;
      }
      if (el.type === "tel") {
        var d = digits(v);
        if (d.length === 11 && d[0] === "1") d = d.slice(1);
        if (d.length !== 10) { setError(el, "Please enter a 10-digit phone number."); return false; }
      }
      if (el.pattern && !new RegExp("^(?:" + el.pattern + ")$").test(v)) {
        var msg = el.name === "birthYear" ? "Please enter a 4-digit year." : "Please enter a valid 5-digit ZIP code.";
        setError(el, msg); return false;
      }
    }
    clearError(el);
    return true;
  }

  function validateAll() {
    var firstBad = null;
    var seenRadio = {};
    $$("input, select, textarea", form).forEach(function (el) {
      if (el.closest(".hp") || el.type === "checkbox") return;
      if (el.type === "radio") {
        if (seenRadio[el.name]) return;
        seenRadio[el.name] = true;
      }
      if (!checkField(el) && !firstBad) firstBad = el;
    });
    return firstBad;
  }

  form.addEventListener("blur", function (e) {
    var el = e.target;
    if (el.matches("input:not([type=radio]):not([type=checkbox]), select, textarea")) checkField(el);
  }, true);
  form.addEventListener("input", function (e) {
    var el = e.target;
    if (el.classList.contains("is-invalid")) checkField(el);
    if (el.type === "radio") clearError(el);
    updateProgress();
  });
  form.addEventListener("change", updateProgress);

  // Light phone formatting: (555) 555-5555
  $$('input[type="tel"]').forEach(function (el) {
    el.addEventListener("blur", function () {
      var d = digits(el.value);
      if (d.length === 11 && d[0] === "1") d = d.slice(1);
      if (d.length === 10) el.value = "(" + d.slice(0, 3) + ") " + d.slice(3, 6) + "-" + d.slice(6);
    });
  });

  /* ---------- Progress ---------- */
  function requiredControls() {
    var out = [], seen = {};
    $$("input, select, textarea", form).forEach(function (el) {
      if (el.closest(".hp") || el.closest("[hidden]")) return;
      if (!(el.required || el.hasAttribute("data-required-when-visible"))) return;
      if (el.type === "radio") { if (seen[el.name]) return; seen[el.name] = true; }
      out.push(el);
    });
    return out;
  }
  function updateProgress() {
    var req = requiredControls();
    var done = req.filter(function (el) {
      if (el.type === "radio") {
        return Array.prototype.some.call(form.elements[el.name], function (r) { return r.checked; });
      }
      return (el.value || "").trim() !== "";
    }).length;
    var pct = req.length ? Math.round((done / req.length) * 100) : 0;
    $("#progressFill").style.width = pct + "%";
    $("#progressLabel").textContent = pct + "% complete";
  }
  updateProgress();

  /* ---------- Collect & submit ---------- */
  function radioVal(name) {
    var r = form.querySelector('input[name="' + name + '"]:checked');
    return r ? r.value : "";
  }
  function val(name) {
    var el = form.elements[name];
    return el ? (el.value || "").trim() : "";
  }

  function collect() {
    var married = radioVal("maritalStatus");
    var hasPartner = married && married !== "Single";
    var kids = radioVal("hasChildren") === "Yes"
      ? $$(".child", childrenList).map(function (c) {
          return { name: $(".child__name", c).value.trim(), birthday: $(".child__birthday", c).value };
        }).filter(function (k) { return k.name; })
      : [];
    var bm = val("birthMonth"), bd = val("birthDay"), by = val("birthYear");
    var birthday = bm && bd
      ? (by ? by + "-" : "") + String(bm).padStart(2, "0") + "-" + String(bd).padStart(2, "0")
      : "";

    return {
      submittedAt: new Date().toISOString(),
      firstName: val("firstName"),
      lastName: val("lastName"),
      mainPhone: val("mainPhone"),
      secondaryPhone: val("secondaryPhone"),
      email: val("email"),
      homeAddress: val("homeAddress"),
      homeCity: val("homeCity"),
      homeState: val("homeState"),
      homeZip: val("homeZip"),
      businessSameAsHome: sameAsHome.checked ? "Yes" : "No",
      businessAddress: val("businessAddress"),
      businessCity: val("businessCity"),
      businessState: form.elements.businessState.value,
      businessZip: val("businessZip"),
      assistantName: val("assistantName"),
      birthday: birthday,
      birthMonth: bm ? MONTHS[parseInt(bm, 10) - 1] : "",
      birthDay: bd,
      maritalStatus: married,
      spouseName: hasPartner ? val("spouseName") : "",
      spouseBirthday: hasPartner ? val("spouseBirthday") : "",
      anniversary: hasPartner ? val("anniversary") : "",
      hasChildren: radioVal("hasChildren"),
      numberOfChildren: String(kids.length),
      children: kids.map(function (k) { return k.name + (k.birthday ? " (" + k.birthday + ")" : ""); }).join("; "),
      childrenJson: JSON.stringify(kids),
      familyNotes: val("familyNotes"),
      specialInterests: val("specialInterests"),
      sportsTeams: val("sportsTeams"),
      favoriteRestaurant: val("favoriteRestaurant"),
      musicType: val("musicType"),
      cigar: val("cigar"),
      wine: val("wine"),
      beer: val("beer"),
      cocktail: val("cocktail"),
      dessert: val("dessert"),
      coffee: val("coffee"),
      travelDestination: val("travelDestination"),
      foodPreferences: val("foodPreferences"),
      shirtSize: radioVal("shirtSize"),
      otherUpdates: val("otherUpdates"),
      website: val("website") // honeypot
    };
  }

  var submitBtn = $("#submitBtn");
  var formError = $("#formError");

  function showFormError(msg) {
    formError.textContent = msg;
    formError.hidden = false;
  }

  function showThanks(firstName) {
    $("#thanksName").textContent = firstName || "friend";
    form.hidden = true;
    $(".progress").hidden = true;
    var t = $("#thanks");
    t.hidden = false;
    t.scrollIntoView({ behavior: "smooth", block: "center" });
    t.focus({ preventScroll: true });
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    formError.hidden = true;

    var bad = validateAll();
    if (bad) {
      showFormError("Please fix the highlighted fields, then submit again.");
      var target = bad.type === "radio" ? bad.closest(".choices") : bad;
      target.scrollIntoView({ behavior: "smooth", block: "center" });
      if (bad.type !== "radio") bad.focus({ preventScroll: true });
      return;
    }

    var data = collect();
    if (data.website) { showThanks(data.firstName); return; } // bot: pretend success

    var onNetlify = !/^(localhost|127\.0\.0\.1|0\.0\.0\.0)$/.test(location.hostname) && location.protocol !== "file:";
    if (!onNetlify && !cfg.SUBMIT_URL) {
      console.info("[AEF survey] Local preview, nothing saved. Payload:", data);
      showFormError("Local preview: nothing was saved. Submissions are saved once the page is on the live site.");
      return;
    }

    submitBtn.disabled = true;
    submitBtn.classList.add("is-loading");
    $(".btn__label", submitBtn).textContent = "Submitting…";

    function encode(extra) {
      var body = new URLSearchParams(extra || {});
      Object.keys(data).forEach(function (k) { body.append(k, data[k]); });
      return body;
    }

    var sends = [];

    // 1. Netlify Forms: saved under Forms → "agent-information-update" in the Netlify dashboard.
    if (onNetlify) {
      sends.push(
        fetch("/", {
          method: "POST",
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
          body: encode({ "form-name": NETLIFY_FORM }).toString()
        }).then(function (res) {
          if (!res.ok) throw new Error("Netlify Forms returned " + res.status);
        })
      );
    }

    // 2. Optional Google Sheet (apps-script/Code.gs). Apps Script sends no CORS
    //    headers, so this is "no-cors": the response can't be read, but the row is written.
    if (cfg.SUBMIT_URL) {
      sends.push(fetch(cfg.SUBMIT_URL, { method: "POST", mode: "no-cors", body: encode() }));
    }

    // Success if at least one destination accepted the response.
    Promise.allSettled(sends)
      .then(function (results) {
        var ok = results.some(function (r) { return r.status === "fulfilled"; });
        results.forEach(function (r) { if (r.status === "rejected") console.error("[AEF survey]", r.reason); });
        if (ok) {
          showThanks(data.firstName);
        } else {
          showFormError("We couldn't send your information. Please try again, or email general@retireaef.com.");
        }
      })
      .then(function () {
        submitBtn.disabled = false;
        submitBtn.classList.remove("is-loading");
        $(".btn__label", submitBtn).textContent = "Submit My Information";
      });
  });
})();
