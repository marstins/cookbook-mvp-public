(function () {
  "use strict";

  window.App = window.App || {};
  App.pages = App.pages || {};

  var h = App.dom.createElement;

  var NETWORK_ERROR = "Could not connect to the server. Please try again.";
  var GENERIC_ERROR = "An unexpected error occurred. Please try again.";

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
      titleInput,
      App.charCounter.attach(titleInput, 40),
      h("label", { className: "form-label" }, "Description"),
      descInput,
      App.charCounter.attach(descInput, 50),
      h("label", { className: "form-label" }, "Ingredients"),
      ingredientList,
      addIngredientBtn,
      h("label", { className: "form-label" }, "Instructions"),
      instructionsInput,
      App.charCounter.attach(instructionsInput, 1000),
      toggleSwitch,
      actions,
    ]);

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

      if (!fields.title || !fields.description || !fields.instructions || fields.ingredients.length === 0) {
        errorMsg.textContent = "Fill in all fields and add at least one ingredient.";
        return;
      }

      setLoading(true);

      var payload = {
        title: fields.title,
        description: fields.description,
        instructions: fields.instructions,
        ingredients: fields.ingredients,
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
