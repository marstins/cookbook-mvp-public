(function () {
  "use strict";

  window.App = window.App || {};
  App.pages = App.pages || {};

  var h = App.dom.createElement;

  var NETWORK_ERROR = "Could not connect to the server. Please try again.";
  var GENERIC_ERROR = "An unexpected error occurred. Please try again.";
  var CATEGORY_OPTIONS = [
    { value: "pasta", label: "Pasta" },
    { value: "pizza", label: "Pizza" },
    { value: "soup", label: "Soup" },
    { value: "sandwich", label: "Sandwich" },
    { value: "casserole", label: "Casserole" },
    { value: "salad", label: "Salad" },
    { value: "dessert", label: "Dessert" },
    { value: "bread", label: "Bread" },
    { value: "appetizer", label: "Appetizer" },
    { value: "breakfast", label: "Breakfast" },
    { value: "beverage", label: "Beverage" },
  ];
  var PREDICT_HINT =
    "Optional. Click \"Predict category\" or \"Predict origin\" to let the model suggest values from your ingredients. If you don't click them, no automatic prediction will run — you can still choose or edit both freely.";

  function createOriginSelect(initialValue) {
    var options = [h("option", { value: "" }, "Select an origin (optional)")];
    var map = App.originFlags ? App.originFlags.MAP : {};
    var keys = Object.keys(map);
    for (var i = 0; i < keys.length; i++) {
      var key = keys[i];
      options.push(
        h("option", { value: key }, App.originFlags.formatLabel(key))
      );
    }
    var select = h("select", { className: "login-input" }, options);
    if (initialValue) select.value = initialValue;
    return select;
  }

  function isValidOrigin(value) {
    return !!(value && App.originFlags && App.originFlags.MAP[value]);
  }

  function createCategorySelect(initialValue) {
    var options = [h("option", { value: "" }, "Select a category (optional)")];
    for (var i = 0; i < CATEGORY_OPTIONS.length; i++) {
      options.push(
        h("option", { value: CATEGORY_OPTIONS[i].value }, CATEGORY_OPTIONS[i].label)
      );
    }
    var select = h("select", { className: "login-input" }, options);
    if (initialValue) select.value = initialValue;
    return select;
  }

  function isValidCategory(value) {
    for (var i = 0; i < CATEGORY_OPTIONS.length; i++) {
      if (CATEGORY_OPTIONS[i].value === value) return true;
    }
    return false;
  }

  function extractId(path) {
    var parts = path.split("/");
    return parts[parts.length - 1] || "";
  }

  function isDraftPath(path) {
    return path.indexOf("/edit-draft") === 0;
  }

  function extractErrorMessage(err) {
    if (!err.status) return NETWORK_ERROR;
    var data = err.data;
    if (!data || typeof data === "string") return GENERIC_ERROR;
    if (data.message) return data.message;
    if (Array.isArray(data.errors) && data.errors.length > 0) {
      return data.errors.map(function (e) { return e.msg || e.message; }).join(". ");
    }
    return GENERIC_ERROR;
  }

  function createIngredientRow(list, value) {
    var input = h("input", {
      type: "text",
      className: "login-input",
      placeholder: "Ingredient",
      minlength: "1",
      maxlength: "30",
      value: value || "",
    });

    var removeBtn = h("button", {
      type: "button",
      className: "btn btn-icon-remove",
      "aria-label": "Remove",
    }, "×");

    var row = h("div", { className: "ingredient-row" }, [
      input,
      App.charCounter.attach(input, 30),
      removeBtn,
    ]);

    removeBtn.addEventListener("click", function () {
      if (list.querySelectorAll(".ingredient-row").length > 1) {
        row.remove();
      }
    });

    return row;
  }

  function collectIngredients(ingredientList) {
    var ingredientRows = ingredientList.querySelectorAll(".ingredient-row input");
    var ingredients = [];
    for (var j = 0; j < ingredientRows.length; j++) {
      var val = ingredientRows[j].value.trim();
      if (val) ingredients.push({ description: val });
    }
    return ingredients;
  }

  function renderEditForm(record, container, isDraft) {
    var errorMsg = h("p", { className: "login-error" });
    var titleError = h("p", { className: "field-error" });
    var descError = h("p", { className: "field-error" });
    var ingredientsError = h("p", { className: "field-error" });
    var instructionsError = h("p", { className: "field-error" });

    var titleInput = h("input", {
      type: "text",
      className: "login-input",
      placeholder: "Title",
      minlength: "1",
      maxlength: "40",
      value: record.title || "",
    });

    var descInput = h("input", {
      type: "text",
      className: "login-input",
      placeholder: "Description",
      minlength: "1",
      maxlength: "50",
      value: record.description || "",
    });

    var instructionsInput = h("textarea", {
      className: "login-input form-textarea",
      placeholder: "Preparation instructions",
      minlength: "1",
      maxlength: "1000",
      rows: "6",
    });
    instructionsInput.value = record.instructions || "";

    var ingredientList = h("div", { className: "ingredient-list" });
    var ingredients = record.ingredients || [];
    for (var i = 0; i < ingredients.length; i++) {
      ingredientList.append(
        createIngredientRow(ingredientList, ingredients[i].description)
      );
    }

    if (ingredients.length === 0) {
      ingredientList.append(createIngredientRow(ingredientList, ""));
    }

    var addIngredientBtn = h(
      "button",
      { type: "button", className: "btn btn-secondary btn-add-ingredient" },
      "+ Ingredient"
    );

    addIngredientBtn.addEventListener("click", function () {
      ingredientList.append(createIngredientRow(ingredientList, ""));
    });

    var hasPredicted = false;
    var categorySelect = createCategorySelect(record.category || "");
    var predictCategoryBtn = h(
      "button",
      { type: "button", className: "btn btn-secondary" },
      "Predict category"
    );
    var categoryRow = h("div", { className: "form-actions" }, [
      categorySelect,
      predictCategoryBtn,
    ]);

    var hasPredictedOrigin = false;
    var originSelect = createOriginSelect(record.origin || "");
    var predictOriginBtn = h(
      "button",
      { type: "button", className: "btn btn-secondary" },
      "Predict origin"
    );
    var originRow = h("div", { className: "form-actions" }, [
      originSelect,
      predictOriginBtn,
    ]);

    var predictStatus = h("p", { className: "form-hint" }, PREDICT_HINT);
    var predictGrid = h("div", { className: "form-predict-grid" }, [
      h("div", { className: "form-predict-col" }, [
        h("label", { className: "form-label" }, "Category"),
        categoryRow,
      ]),
      h("div", { className: "form-predict-col" }, [
        h("label", { className: "form-label" }, "Origin"),
        originRow,
      ]),
    ]);

    ingredientList.addEventListener("input", function () {
      if (hasPredicted || hasPredictedOrigin) {
        predictStatus.textContent =
          "Ingredients changed — click \"Predict category\" or \"Predict origin\" again to update the suggestion.";
      }
    });

    predictCategoryBtn.addEventListener("click", function () {
      var ingredients = collectIngredients(ingredientList).map(function (item) {
        return item.description;
      });
      errorMsg.textContent = "";

      if (ingredients.length === 0) {
        errorMsg.textContent = "Add at least one ingredient before predicting the category.";
        return;
      }

      predictCategoryBtn.disabled = true;
      predictCategoryBtn.textContent = "Predicting...";

      App.http
        .post("/recipes/predict-category", { ingredients: ingredients })
        .then(function (res) {
          var predicted = res && res.category ? String(res.category) : "";
          if (!isValidCategory(predicted)) {
            errorMsg.textContent = "Could not predict a valid category. Please choose one manually.";
            return;
          }
          categorySelect.value = predicted;
          hasPredicted = true;
          predictStatus.textContent =
            "Suggested category: " + predicted + ". You can edit it anytime before or after saving.";
        })
        .catch(function (err) {
          errorMsg.textContent = extractErrorMessage(err);
        })
        .finally(function () {
          predictCategoryBtn.disabled = false;
          predictCategoryBtn.textContent = "Predict category";
        });
    });

    predictOriginBtn.addEventListener("click", function () {
      var ingredients = collectIngredients(ingredientList).map(function (item) {
        return item.description;
      });
      errorMsg.textContent = "";

      if (ingredients.length === 0) {
        errorMsg.textContent = "Add at least one ingredient before predicting the origin.";
        return;
      }

      predictOriginBtn.disabled = true;
      predictOriginBtn.textContent = "Predicting...";

      App.http
        .post("/recipes/predict-origin", { ingredients: ingredients })
        .then(function (res) {
          var predicted = res && res.origin ? String(res.origin) : "";
          if (!isValidOrigin(predicted)) {
            errorMsg.textContent = "Could not predict a valid origin. Please choose one manually.";
            return;
          }
          originSelect.value = predicted;
          hasPredictedOrigin = true;
          predictStatus.textContent =
            "Suggested origin: " + App.originFlags.formatLabel(predicted) + ". You can edit it anytime before or after saving.";
        })
        .catch(function (err) {
          errorMsg.textContent = extractErrorMessage(err);
        })
        .finally(function () {
          predictOriginBtn.disabled = false;
          predictOriginBtn.textContent = "Predict origin";
        });
    });

    var submitDraftBtn = null;
    if (isDraft) {
      submitDraftBtn = h(
        "button",
        { type: "button", className: "btn btn-draft form-submit" },
        "Save draft"
      );
    }

    var submitBtn = h(
      "button",
      { type: "submit", className: "btn btn-primary form-submit" },
      isDraft ? "Save recipe" : "Save changes"
    );

    var toggleCheckbox = h("input", {
      type: "checkbox",
      className: "toggle-input",
      id: "is-public-toggle-edit",
    });
    toggleCheckbox.checked = !isDraft && !!record.is_public;

    var toggleSwitch = h("label", { className: "toggle", for: "is-public-toggle-edit" }, [
      toggleCheckbox,
      h("span", { className: "toggle-slider" }),
      h("span", { className: "toggle-label" }, "Public recipe"),
    ]);
    toggleSwitch.hidden = isDraft;

    var discardBtn = h(
      "button",
      { type: "button", className: "btn btn-danger form-submit" },
      isDraft ? "Discard draft" : "Delete recipe"
    );

    var actions = h("div", { className: "form-actions" }, [submitBtn, discardBtn]);
    if (submitDraftBtn) {
      actions.prepend(submitDraftBtn);
    }

    var form = h("form", { className: "form-create-recipe", novalidate: "true" }, [
      errorMsg,
      h("label", { className: "form-label" }, "Title"),
      titleError,
      titleInput,
      App.charCounter.attach(titleInput, 40),
      h("label", { className: "form-label" }, "Description"),
      descError,
      descInput,
      App.charCounter.attach(descInput, 50),
      h("label", { className: "form-label" }, "Ingredients"),
      ingredientsError,
      ingredientList,
      addIngredientBtn,
      predictGrid,
      predictStatus,
      h("label", { className: "form-label" }, "Instructions"),
      instructionsError,
      instructionsInput,
      App.charCounter.attach(instructionsInput, 1000),
      toggleSwitch,
      actions,
    ]);

    titleInput.addEventListener("input", function () {
      titleInput.classList.remove("is-invalid");
      titleError.textContent = "";
    });
    descInput.addEventListener("input", function () {
      descInput.classList.remove("is-invalid");
      descError.textContent = "";
    });
    instructionsInput.addEventListener("input", function () {
      instructionsInput.classList.remove("is-invalid");
      instructionsError.textContent = "";
    });
    ingredientList.addEventListener("input", function () {
      var inputs = ingredientList.querySelectorAll(".ingredient-row input");
      for (var i = 0; i < inputs.length; i++) inputs[i].classList.remove("is-invalid");
      ingredientsError.textContent = "";
    });

    function clearFieldErrors() {
      titleInput.classList.remove("is-invalid");
      descInput.classList.remove("is-invalid");
      instructionsInput.classList.remove("is-invalid");
      var inputs = ingredientList.querySelectorAll(".ingredient-row input");
      for (var i = 0; i < inputs.length; i++) inputs[i].classList.remove("is-invalid");
      titleError.textContent = "";
      descError.textContent = "";
      ingredientsError.textContent = "";
      instructionsError.textContent = "";
    }

    function setLoading(loading) {
      if (submitDraftBtn) {
        submitDraftBtn.disabled = loading;
        submitDraftBtn.textContent = loading ? "Saving..." : "Save draft";
      }
      submitBtn.disabled = loading;
      submitBtn.textContent = loading
        ? "Saving..."
        : isDraft
          ? "Save recipe"
          : "Save changes";
      discardBtn.disabled = loading;
      discardBtn.textContent = isDraft ? "Discard draft" : "Delete recipe";
      addIngredientBtn.disabled = loading;
      categorySelect.disabled = loading;
      predictCategoryBtn.disabled = loading;
      originSelect.disabled = loading;
      predictOriginBtn.disabled = loading;
      titleInput.disabled = loading;
      descInput.disabled = loading;
      instructionsInput.disabled = loading;
    }

    function readFields() {
      return {
        title: titleInput.value.trim(),
        description: descInput.value.trim(),
        instructions: instructionsInput.value.trim(),
        ingredients: collectIngredients(ingredientList),
        category: categorySelect.value || null,
        origin: originSelect.value || null,
      };
    }

    function saveDraft() {
      var fields = readFields();
      errorMsg.textContent = "";
      setLoading(true);

      App.http
        .put("/drafts/" + record.id, {
          title: fields.title || null,
          description: fields.description || null,
          instructions: fields.instructions || null,
          ingredients: fields.ingredients,
        })
        .then(function () {
          App.toast.success("Draft saved.");
          window.location.hash = "#/drafts";
        })
        .catch(function (err) {
          setLoading(false);
          errorMsg.textContent = extractErrorMessage(err);
        });
    }

    function saveRecipe() {
      var fields = readFields();
      errorMsg.textContent = "";
      clearFieldErrors();

      var firstInvalid = null;
      if (!fields.title) {
        titleInput.classList.add("is-invalid");
        titleError.textContent = "Title is required.";
        if (!firstInvalid) firstInvalid = titleInput;
      }
      if (!fields.description) {
        descInput.classList.add("is-invalid");
        descError.textContent = "Description is required.";
        if (!firstInvalid) firstInvalid = descInput;
      }
      if (fields.ingredients.length === 0) {
        var firstIng = ingredientList.querySelector(".ingredient-row input");
        if (firstIng) firstIng.classList.add("is-invalid");
        ingredientsError.textContent = "Add at least one ingredient.";
        if (!firstInvalid) firstInvalid = firstIng;
      }
      if (!fields.instructions) {
        instructionsInput.classList.add("is-invalid");
        instructionsError.textContent = "Instructions are required.";
        if (!firstInvalid) firstInvalid = instructionsInput;
      }

      if (firstInvalid) {
        errorMsg.textContent = "Fill in all required fields and add at least one ingredient.";
        firstInvalid.scrollIntoView({ behavior: "smooth", block: "center" });
        firstInvalid.focus();
        return;
      }

      setLoading(true);

      var payload = {
        title: fields.title,
        description: fields.description,
        instructions: fields.instructions,
        ingredients: fields.ingredients,
        category: fields.category,
        origin: fields.origin,
        is_public: toggleCheckbox.checked,
      };

      var request = isDraft
        ? App.http.post("/recipes/", payload).then(function () {
            return App.http.delete("/drafts/" + record.id).catch(function () {});
          })
        : App.http.put("/recipes/" + record.id, payload);

      request
        .then(function () {
          if (isDraft) {
            App.toast.success("Recipe created successfully!");
            window.location.hash = "#/";
            return;
          }
          App.toast.success("Recipe updated successfully.");
          setLoading(false);
        })
        .catch(function (err) {
          setLoading(false);
          errorMsg.textContent = extractErrorMessage(err);
        });
    }

    function discardRecord() {
      var name = "\"" + (record.title || "Untitled") + "\"";

      App.confirmDialog(isDraft
        ? {
            title: "Discard draft?",
            message: "The draft " + name + " will be discarded. This action cannot be undone.",
            confirmLabel: "Discard",
          }
        : {
            title: "Delete recipe?",
            message: "The recipe " + name + " will be deleted. This action cannot be undone.",
            confirmLabel: "Delete",
          }
      ).then(function (confirmed) {
        if (!confirmed) return;

        errorMsg.textContent = "";
        setLoading(true);
        discardBtn.textContent = isDraft ? "Discarding..." : "Deleting...";

        var endpoint = isDraft ? "/drafts/" + record.id : "/recipes/" + record.id;

        App.http
          .delete(endpoint)
          .then(function () {
            window.location.hash = isDraft ? "#/drafts" : "#/";
          })
          .catch(function (err) {
            setLoading(false);
            errorMsg.textContent = extractErrorMessage(err);
          });
      });
    }

    if (submitDraftBtn) {
      submitDraftBtn.addEventListener("click", saveDraft);
    }

    discardBtn.addEventListener("click", discardRecord);

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      saveRecipe();
    });

    var backBtn = h(
      "button",
      { type: "button", className: "btn btn-secondary form-back-btn" },
      isDraft ? "Back" : "Back to recipe"
    );

    backBtn.addEventListener("click", function () {
      window.location.hash = isDraft ? "#/drafts" : "#/recipe/" + record.id;
    });

    var page = h("div", { className: "page" }, [
      h("h1", { className: "page-title" }, isDraft ? "Edit draft" : "Edit Recipe"),
      h("p", { className: "page-subtitle" }, record.title || "Untitled"),
      h("div", { className: "form-create-recipe" }, [backBtn]),
      form,
    ]);

    container.append(page);
    titleInput.focus();
  }

  App.pages.renderEditRecipe = function renderEditRecipe(container, path) {
    var isDraft = isDraftPath(path);
    var recordId = extractId(path);
    var loading = h("p", { className: "page-empty" }, isDraft ? "Loading draft..." : "Loading recipe...");
    var page = h("div", { className: "page" });

    page.append(loading);
    container.append(page);

    if (!recordId || recordId === "edit-recipe" || recordId === "edit-draft") {
      loading.textContent = isDraft ? "Draft not found." : "Recipe not found.";
      return;
    }

    var endpoint = isDraft ? "/drafts/" + recordId : "/recipes/" + recordId;

    App.http
      .get(endpoint)
      .then(function (record) {
        var store = App._store;
        var user = store.get("user");

        if (!user || record.author_id !== user.id) {
          loading.textContent = isDraft
            ? "You do not have permission to edit this draft."
            : "You do not have permission to edit this recipe.";
          return;
        }

        page.remove();
        renderEditForm(record, container, isDraft);
      })
      .catch(function (err) {
        if (err.status === 404) {
          loading.textContent = isDraft ? "Draft not found." : "Recipe not found.";
          return;
        }
        loading.textContent = isDraft ? "Error loading draft." : "Error loading recipe.";
      });
  };
})();
