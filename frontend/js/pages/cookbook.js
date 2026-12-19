(function () {
  "use strict";

  window.App = window.App || {};
  App.pages = App.pages || {};

  var h = App.dom.createElement;
  var DEFAULT_PER_PAGE = 10;

  function renderRecipeCard(recipe) {
    var ingredientsList = h("ul", { className: "recipe-ingredients" });

    for (var i = 0; i < recipe.ingredients.length; i++) {
      ingredientsList.append(
        h("li", {}, recipe.ingredients[i].description)
      );
    }

    var viewBtn = h(
      "button",
      { type: "button", className: "btn btn-primary btn-sm btn-view-recipe" },
      "View recipe"
    );

    viewBtn.addEventListener("click", function () {
      window.location.hash = "#/recipe/" + recipe.id;
    });

    var headerChildren = [
      h("h3", { className: "recipe-card-title" }, recipe.title),
    ];
    var originFlag = App.originFlags ? App.originFlags.getFlag(recipe.origin) : "";
    if (originFlag) {
      var originLabel = App.originFlags.formatLabel(recipe.origin);
      headerChildren.push(
        h("span", {
          className: "recipe-origin-flag",
          title: originLabel,
          "aria-label": originLabel,
        }, originFlag)
      );
    }

    var bodyChildren = [
      h("div", { className: "recipe-card-header" }, headerChildren),
      h("p", { className: "recipe-card-desc" }, recipe.description),
      h("span", { className: "recipe-card-label" }, "Ingredients"),
      ingredientsList,
      h("span", { className: "recipe-card-label" }, "Preparation"),
      h("p", { className: "recipe-card-instructions" }, recipe.instructions),
    ];

    if (recipe.original_author_name && recipe.original_recipe_id) {
      var originalLink = h(
        "a",
        { href: "#/recipe/" + recipe.original_recipe_id, className: "original-recipe-link" },
        "Original recipe"
      );

      bodyChildren.push(
        h("p", { className: "recipe-card-original" }, [
          originalLink,
          " by " + recipe.original_author_name,
        ])
      );
    }

    var footerChildren = [];
    if (recipe.category) {
      footerChildren.push(
        h("span", { className: "recipe-category-badge" }, recipe.category)
      );
    }
    footerChildren.push(viewBtn);

    return h("div", { className: "recipe-card" }, [
      h("div", { className: "recipe-card-body" }, bodyChildren),
      h(
        "div",
        {
          className: recipe.category
            ? "recipe-card-footer"
            : "recipe-card-footer recipe-card-footer--end",
        },
        footerChildren
      ),
    ]);
  }

  function renderPagination(container, pag, onPageChange) {
    container.innerHTML = "";

    var prevBtn = h(
      "button",
      { type: "button", className: "btn btn-secondary btn-sm" },
      "Previous"
    );
    prevBtn.disabled = pag.page <= 1;
    prevBtn.addEventListener("click", function () {
      if (pag.page > 1) onPageChange(pag.page - 1);
    });

    var pageInfo = h("span", { className: "pagination-info" },
      "Page " + pag.page + " of " + pag.total_pages
    );

    var nextBtn = h(
      "button",
      { type: "button", className: "btn btn-secondary btn-sm" },
      "Next"
    );
    nextBtn.disabled = pag.page >= pag.total_pages;
    nextBtn.addEventListener("click", function () {
      if (pag.page < pag.total_pages) onPageChange(pag.page + 1);
    });

    var totalInfo = h("span", { className: "pagination-total" },
      pag.total_items + (pag.total_items === 1 ? " recipe" : " recipes")
    );

    container.append(prevBtn, pageInfo, nextBtn, totalInfo);
  }

  App.pages.renderCookbook = function renderCookbook(container) {
    var store = App._store;
    var user = store.get("user");

    var grid = h("div", { className: "recipe-grid" });
    var emptyMsg = h("p", { className: "page-empty" }, "Loading recipes...");
    var pagination = h("div", { className: "pagination" });

    var page = h("div", { className: "page" }, [
      h("h1", { className: "page-title" }, "My Cookbook"),
      h("p", { className: "page-subtitle" }, "Your saved recipes appear here."),
      emptyMsg,
      grid,
      pagination,
    ]);

    container.append(page);

    function loadPage(pageNum) {
      grid.innerHTML = "";
      emptyMsg.textContent = "Loading recipes...";
      pagination.innerHTML = "";

      App.http
        .get("/recipes/author/" + user.id + "?page=" + pageNum + "&per_page=" + DEFAULT_PER_PAGE)
        .then(function (response) {
          var recipes = response.items;
          var pag = response.pagination;

          emptyMsg.textContent = "";

          if (!recipes || recipes.length === 0) {
            emptyMsg.textContent = pageNum === 1
              ? "You don't have any recipes yet."
              : "No recipes on this page.";
            if (pag.total_pages > 0) {
              renderPagination(pagination, pag, loadPage);
            }
            return;
          }

          for (var i = 0; i < recipes.length; i++) {
            grid.append(renderRecipeCard(recipes[i]));
          }

          renderPagination(pagination, pag, loadPage);
        })
        .catch(function () {
          emptyMsg.textContent = "Error loading recipes.";
        });
    }

    loadPage(1);
  };
})();
