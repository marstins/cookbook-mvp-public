(function () {
  "use strict";

  window.App = window.App || {};
  App.pages = App.pages || {};

  var h = App.dom.createElement;

  var NETWORK_ERROR = "Could not connect to the server. Please try again.";
  var GENERIC_ERROR = "An unexpected error occurred. Please try again.";
  var FILE_TOO_LARGE = "The uploaded file is too large.";
  var FILE_TYPE_INVALID = "Upload a PNG, JPG or PDF file.";
  var ALLOWED_TYPES = {
    "image/jpeg": true,
    "image/png": true,
    "application/pdf": true,
  };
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

  function inferFileType(file) {
    if (file.type && ALLOWED_TYPES[file.type]) return file.type;
    var name = (file.name || "").toLowerCase();
    if (name.slice(-4) === ".jpg" || name.slice(-5) === ".jpeg") return "image/jpeg";
    if (name.slice(-4) === ".png") return "image/png";
    if (name.slice(-4) === ".pdf") return "application/pdf";
    return "";
  }

  function normalizeDataUri(dataUri) {
    return dataUri.replace(/^data:image\/jpg;base64,/i, "data:image/jpeg;base64,");
  }

  function readFileAsDataUri(file) {
    return new Promise(function (resolve, reject) {
      var reader = new FileReader();
      reader.onload = function () {
        resolve(normalizeDataUri(String(reader.result || "")));
      };
      reader.onerror = function () {
        reject(new Error("Could not read the file."));
      };
      reader.readAsDataURL(file);
    });
  }

  function createIngredientRow(list, value) {
    var input = h("input", {
      type: "text",
      className: "login-input",
      placeholder: "Ingredient",
      required: "true",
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
    for (var i = 0; i < ingredientRows.length; i++) {
      var val = ingredientRows[i].value.trim();
      if (val) ingredients.push({ description: val });
    }
    return ingredients;
  }

  App.pages.renderCreateRecipe = function renderCreateRecipe(container) {
    var draftId = null;

    var uploadError = h("p", { className: "login-error form-upload-error" });
    var fileInput = h("input", {
      type: "file",
      className: "form-upload-input",
      accept: "image/png,image/jpeg,application/pdf,.png,.jpg,.jpeg,.pdf",
    });
    var uploadBtn = h(
      "button",
      { type: "button", className: "btn btn-primary form-upload-btn" },
      "Upload file"
    );

    var errorMsg = h("p", { className: "login-error" });
    var titleError = h("p", { className: "field-error" });
    var descError = h("p", { className: "field-error" });
    var ingredientsError = h("p", { className: "field-error" });
    var instructionsError = h("p", { className: "field-error" });

    var titleInput = h("input", {
      type: "text",
      className: "login-input",
      placeholder: "Title",
      required: "true",
      minlength: "1",
      maxlength: "40",
    });

    var descInput = h("input", {
      type: "text",
      className: "login-input",
      placeholder: "Description",
      required: "true",
      minlength: "1",
      maxlength: "50",
    });

    var instructionsInput = h("textarea", {
      className: "login-input form-textarea",
      placeholder: "Preparation instructions",
      required: "true",
      minlength: "1",
      maxlength: "1000",
      rows: "6",
    });

    var ingredientList = h("div", { className: "ingredient-list" });
    ingredientList.append(createIngredientRow(ingredientList, ""));

    var addIngredientBtn = h(
      "button",
      { type: "button", className: "btn btn-secondary btn-add-ingredient" },
      "+ Ingredient"
    );

    addIngredientBtn.addEventListener("click", function () {
      ingredientList.append(createIngredientRow(ingredientList, ""));
    });

    var hasPredicted = false;
    var categorySelect = createCategorySelect("");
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
    var originSelect = createOriginSelect("");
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

    var submitDraftBtn = h(
      "button",
      { type: "button", className: "btn btn-draft form-submit" },
      "Save draft"
    );
    submitDraftBtn.hidden = true;

    var submitBtn = h(
      "button",
      { type: "submit", className: "btn btn-primary form-submit" },
      "Create Recipe"
    );

    var toggleCheckbox = h("input", {
      type: "checkbox",
      className: "toggle-input",
      id: "is-public-toggle",
    });

    var toggleSwitch = h("label", { className: "toggle", for: "is-public-toggle" }, [
      toggleCheckbox,
      h("span", { className: "toggle-slider" }),
      h("span", { className: "toggle-label" }, "Public recipe"),
    ]);

    var actions = h("div", { className: "form-actions" }, [submitDraftBtn, submitBtn]);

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
      uploadBtn.disabled = loading;
      fileInput.disabled = loading;
      submitDraftBtn.disabled = loading;
      submitDraftBtn.textContent = "Save draft";
      submitBtn.disabled = loading;
      submitBtn.textContent = loading ? "Creating..." : "Create Recipe";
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

    function fillFormFromDraft(draft) {
      draftId = draft.id;
      titleInput.value = draft.title || "";
      descInput.value = draft.description || "";
      instructionsInput.value = draft.instructions || "";
      categorySelect.value = "";
      hasPredicted = false;
      originSelect.value = "";
      hasPredictedOrigin = false;
      predictStatus.textContent = PREDICT_HINT;

      ingredientList.innerHTML = "";
      var ingredients = Array.isArray(draft.ingredients) ? draft.ingredients : [];
      if (ingredients.length === 0) {
        ingredientList.append(createIngredientRow(ingredientList, ""));
      } else {
        for (var i = 0; i < ingredients.length; i++) {
          ingredientList.append(
            createIngredientRow(ingredientList, ingredients[i].description || "")
          );
        }
      }

      var isDraft = !!(draft.id && draft.is_draft === true);
      submitDraftBtn.hidden = !isDraft;
      toggleSwitch.hidden = isDraft;
      if (isDraft) toggleCheckbox.checked = false;
      App.charCounter.refresh(form);
      form.scrollIntoView({ behavior: "smooth", block: "start" });
      titleInput.focus();
    }

    function saveDraft() {
      if (!draftId) return;

      errorMsg.textContent = "";
      setLoading(true);
      submitDraftBtn.textContent = "Saving...";

      var fields = readFields();

      App.http
        .put("/drafts/" + draftId, {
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

    function createRecipe() {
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

      var request = App.http.post("/recipes/", payload);
      if (draftId) {
        request = request.then(function () {
          return App.http.delete("/drafts/" + draftId).catch(function () {});
        });
      }

      request
        .then(function () {
          App.toast.success("Recipe created successfully!");
          window.location.hash = "#/";
        })
        .catch(function (err) {
          setLoading(false);
          errorMsg.textContent = extractErrorMessage(err);
        });
    }

    function importFile(file) {
      uploadError.textContent = "";
      errorMsg.textContent = "";

      if (!file) return;

      if (!inferFileType(file)) {
        uploadError.textContent = FILE_TYPE_INVALID;
        fileInput.value = "";
        return;
      }

      if (file.size > App.config.MAX_UPLOAD_BYTES) {
        uploadError.textContent = FILE_TOO_LARGE;
        fileInput.value = "";
        return;
      }

      setLoading(true);
      uploadBtn.textContent = "Reading file...";

      readFileAsDataUri(file)
        .then(function (sourceData) {
          uploadBtn.textContent = "Extracting text...";
          return App.http.post("/drafts/", { source_data: sourceData });
        })
        .then(function (draft) {
          setLoading(false);
          uploadBtn.textContent = "Upload file";
          fileInput.value = "";
          if (!draft || !draft.id) {
            uploadError.textContent = GENERIC_ERROR;
            return;
          }
          fillFormFromDraft(draft);
        })
        .catch(function (err) {
          setLoading(false);
          uploadBtn.textContent = "Upload file";
          fileInput.value = "";
          if (err && err.status === 413) {
            uploadError.textContent = FILE_TOO_LARGE;
            return;
          }
          uploadError.textContent = err && err.message === "Could not read the file."
            ? err.message
            : extractErrorMessage(err);
        });
    }

    uploadBtn.addEventListener("click", function () {
      fileInput.click();
    });

    fileInput.addEventListener("change", function () {
      importFile(fileInput.files && fileInput.files[0]);
    });

    submitDraftBtn.addEventListener("click", saveDraft);

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      createRecipe();
    });

    var page = h("div", { className: "page" }, [
      h("h1", { className: "page-title" }, "Create Recipe"),
      h("p", { className: "page-subtitle" }, "Create and share a new recipe."),
      h("div", { className: "form-upload" }, [
        uploadError,
        fileInput,
        uploadBtn,
        h("p", { className: "form-upload-hint" }, "PNG, JPG or PDF, up to 1 MB."),
      ]),
      h("p", { className: "form-or" }, "or"),
      form,
    ]);

    container.append(page);
  };
})();
