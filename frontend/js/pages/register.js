(function () {
  "use strict";

  window.App = window.App || {};
  App.pages = App.pages || {};

  var h = App.dom.createElement;

  var NETWORK_ERROR = "Could not connect to the server. Please try again.";
  var GENERIC_ERROR = "An unexpected error occurred. Please try again.";

  function extractErrorMessage(err) {
    if (!err.status) return NETWORK_ERROR;

    var data = err.data;
    if (!data || typeof data === "string") return GENERIC_ERROR;

    if (data.message) return data.message;

    if (Array.isArray(data.errors) && data.errors.length > 0) {
      return data.errors.map(function (e) { return e.msg; }).join(". ");
    }

    return GENERIC_ERROR;
  }

  App.pages.renderRegister = function renderRegister(container, options) {
    var store = options.store;

    var errorMsg = h("p", { className: "login-error" });
    var successMsg = h("p", { className: "login-success" });

    var nameInput = h("input", {
      type: "text",
      className: "login-input",
      placeholder: "Username",
      required: "true",
      minlength: "5",
      maxlength: "20",
    });

    var emailInput = h("input", {
      type: "email",
      className: "login-input",
      placeholder: "Email",
      required: "true",
      minlength: "5",
      maxlength: "30",
    });

    var passwordInput = h("input", {
      type: "password",
      className: "login-input",
      placeholder: "Password (min. 8 characters)",
      required: "true",
      minlength: "8",
      maxlength: "30",
    });

    var confirmInput = h("input", {
      type: "password",
      className: "login-input",
      placeholder: "Confirm password",
      required: "true",
      minlength: "8",
      maxlength: "30",
    });

    var submitBtn = h(
      "button",
      { type: "submit", className: "btn btn-primary login-btn-half" },
      "Create account"
    );

    var backBtn = h(
      "button",
      { type: "button", className: "btn btn-ghost login-btn-half" },
      "Back"
    );

    backBtn.addEventListener("click", function () {
      store.set("authView", "login");
    });

    var btnRow = h("div", { className: "login-btn-row" }, [backBtn, submitBtn]);

    var form = h("form", { className: "login-form", novalidate: "true" }, [
      h("h1", { className: "login-title" }, "Cookbook"),
      h("p", { className: "login-subtitle" }, "Create your account"),
      errorMsg,
      successMsg,
      nameInput,
      emailInput,
      passwordInput,
      confirmInput,
      btnRow,
    ]);

    function setLoading(loading) {
      submitBtn.disabled = loading;
      submitBtn.textContent = loading ? "Creating..." : "Create account";
      backBtn.disabled = loading;
      nameInput.disabled = loading;
      emailInput.disabled = loading;
      passwordInput.disabled = loading;
      confirmInput.disabled = loading;
    }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      errorMsg.textContent = "";
      successMsg.textContent = "";

      var name = nameInput.value.trim();
      var email = emailInput.value.trim();
      var password = passwordInput.value;
      var confirm = confirmInput.value;

      if (!name || !email || !password || !confirm) {
        errorMsg.textContent = "Fill in all fields.";
        return;
      }

      if (password !== confirm) {
        errorMsg.textContent = "Passwords do not match.";
        return;
      }

      setLoading(true);

      App.http
        .post("/users/", { name: name, email: email, password: password })
        .then(function () {
          return App.http.post("/auth/", { email: email, password: password });
        })
        .then(function (user) {
          store.set("user", user);
        })
        .catch(function (err) {
          setLoading(false);
          errorMsg.textContent = extractErrorMessage(err);
        });
    });

    var wrapper = h("div", { className: "login-page" }, [form]);

    container.append(wrapper);
    nameInput.focus();
  };
})();
