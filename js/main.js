var contactNameInput = document.getElementById("contactNameInput");
var contactPhoneInput = document.getElementById("contactPhoneInput");
var contactEmailInput = document.getElementById("contactEmailInput");
var contactAddressInput = document.getElementById("contactAddressInput");
var contactGroupSelect = document.getElementById("contactGroupSelect");
var contactNotesInput = document.getElementById("contactNotesInput");
var contactFavCheckbox = document.getElementById("contactFavCheckbox");
var contactEmergCheckbox = document.getElementById("contactEmergCheckbox");

var nameErrorMsg = document.getElementById("nameErrorMsg");
var phoneErrorMsg = document.getElementById("phoneErrorMsg");

var saveContactBtn = document.getElementById("saveContactBtn");
var contactModalTitle = document.getElementById("contactModalTitle");
var openAddModalBtn = document.getElementById("openAddModalBtn");
var searchInput = document.getElementById("searchInput");

var totalStatCard = document.getElementById("totalStatCard");
var favStatCard = document.getElementById("favStatCard");
var emergStatCard = document.getElementById("emergStatCard");

var contactsContainer = document.getElementById("contactsContainer");
var favListContainer = document.getElementById("favListContainer");
var emergListContainer = document.getElementById("emergListContainer");

var totalCount = document.getElementById("totalCount");
var favCount = document.getElementById("favCount");
var emergCount = document.getElementById("emergCount");
var subtitleCount = document.getElementById("subtitleCount");

var deleteContactName = document.getElementById("deleteContactName");
var confirmDeleteBtn = document.getElementById("confirmDeleteBtn");

var contactModalEl = document.getElementById("contactModal");
var contactModal = bootstrap.Modal.getOrCreateInstance(contactModalEl);

var deleteConfirmModalEl = document.getElementById("deleteConfirmModal");
var deleteConfirmModal = bootstrap.Modal.getOrCreateInstance(deleteConfirmModalEl);

var contactsList = [];
var currentUpdateIndex = -1;
var currentDeleteIndex = -1;
var activeFilterType = "all";

loadContactsFromStorage();

function loadContactsFromStorage() {
  var savedData = localStorage.getItem("contactsData");
  if (savedData !== null) {
    try {
      var parsed = JSON.parse(savedData);
      contactsList = Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      contactsList = [];
    }
  } else {
    contactsList = [];
  }
  renderAllUI();
}

function forceCloseModal(modalInstance, modalElement) {
  modalInstance.hide();
  setTimeout(function () {
    modalElement.classList.remove("show");
    modalElement.setAttribute("aria-hidden", "true");
    modalElement.style.display = "none";
    document.body.classList.remove("modal-open");
    document.body.style.removeProperty("overflow");
    document.body.style.removeProperty("padding-right");
    var backdrops = document.querySelectorAll(".modal-backdrop");
    for (var i = 0; i < backdrops.length; i++) {
      backdrops[i].remove();
    }
    renderAllUI();
  }, 120);
}

openAddModalBtn.onclick = function () {
  currentUpdateIndex = -1;
  contactModalTitle.innerHTML = "Add New Contact";
  saveContactBtn.innerHTML = '<i class="fa-solid fa-check me-1"></i> Save Contact';
  clearForm();
};

saveContactBtn.onclick = function () {
  if (!validateForm()) {
    return;
  }

  var isNewContact = currentUpdateIndex === -1;

  var contactObj = {
    name: contactNameInput.value.trim(),
    phone: contactPhoneInput.value.trim(),
    email: contactEmailInput.value.trim(),
    address: contactAddressInput.value.trim(),
    group: contactGroupSelect.value,
    notes: contactNotesInput.value.trim(),
    isFav: contactFavCheckbox.checked,
    isEmerg: contactEmergCheckbox.checked,
  };

  if (isNewContact) {
    contactsList.push(contactObj);
  } else {
    contactsList[currentUpdateIndex] = contactObj;
    currentUpdateIndex = -1;
  }

  saveToStorage();
  renderAllUI();
  clearForm();
  forceCloseModal(contactModal, contactModalEl);

  if (isNewContact && typeof Swal !== "undefined") {
    setTimeout(function () {
      Swal.fire({
        icon: "success",
        title: "Added!",
        text: "Contact has been saved successfully.",
        timer: 1800,
        showConfirmButton: false,
      });
    }, 150);
  }
};

function validateForm() {
  var isValid = true;
  var egyptPhoneRegex = /^01[0125][0-9]{8}$/;

  if (contactNameInput.value.trim() === "") {
    nameErrorMsg.classList.remove("d-none");
    isValid = false;
  } else {
    nameErrorMsg.classList.add("d-none");
  }

  if (!egyptPhoneRegex.test(contactPhoneInput.value.trim())) {
    phoneErrorMsg.classList.remove("d-none");
    isValid = false;
  } else {
    phoneErrorMsg.classList.add("d-none");
  }

  return isValid;
}

function getInitials(fullName) {
  var parts = fullName.trim().split(" ");
  if (parts.length > 1) {
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }
  return fullName.slice(0, 2).toUpperCase();
}

function getCardHoverClass(item) {
  if (item.isEmerg) {
    return "contact-card-emerg";
  }
  if (item.isFav) {
    return "contact-card-fav";
  }
  return "contact-card-normal";
}

function getFilteredItemsWithIndex() {
  var term = searchInput.value.toLowerCase().trim();
  var result = [];

  for (var i = 0; i < contactsList.length; i++) {
    var item = contactsList[i];
    var matchesFilter = true;

    if (activeFilterType === "fav") {
      matchesFilter = item.isFav === true;
    } else if (activeFilterType === "emerg") {
      matchesFilter = item.isEmerg === true;
    }

    var itemEmail = item.email ? item.email.toLowerCase() : "";
    var matchesSearch =
      term === "" || item.name.toLowerCase().includes(term) || item.phone.includes(term) || itemEmail.includes(term);

    if (matchesFilter && matchesSearch) {
      result.push({
        item: item,
        realIndex: i,
      });
    }
  }

  return result;
}

function renderAllUI() {
  updateStatsAndSidebars();
  var visibleEntries = getFilteredItemsWithIndex();
  displayContacts(visibleEntries);
}

function displayContacts(entries) {
  var cardsHTML = "";

  if (entries.length === 0) {
    cardsHTML = `
      <div class="col-12 text-center py-5 my-4">
        <div class="empty-icon mx-auto mb-3 rounded-4 d-flex align-items-center justify-content-center text-muted">
          <i class="fa-solid fa-address-book fs-3"></i>
        </div>
        <h5 class="fw-semibold text-secondary mb-1">No contacts found</h5>
        <p class="text-muted small">Click "Add Contact" to get started</p>
      </div>
    `;
  } else {
    for (var i = 0; i < entries.length; i++) {
      var item = entries[i].item;
      var realIndex = entries[i].realIndex;
      var initials = getInitials(item.name);
      var cardHoverClass = getCardHoverClass(item);

      var favBadge = item.isFav
        ? `<span class="position-absolute top-0 end-0 translate-middle-y bg-warning text-white rounded-circle d-flex align-items-center justify-content-center badge-mini"><i class="fa-solid fa-star"></i></span>`
        : "";

      var emergBadge = item.isEmerg
        ? `<span class="position-absolute bottom-0 end-0 bg-danger text-white rounded-circle d-flex align-items-center justify-content-center badge-mini"><i class="fa-solid fa-heart-pulse"></i></span>`
        : "";

      var emergTag = item.isEmerg
        ? `<span class="badge tag-emerg rounded-2 px-2 py-1"><i class="fa-solid fa-heart-pulse me-1"></i>Emergency</span>`
        : "";

      var phoneLinkHTML = `
        <a href="tel:${item.phone}" class="d-inline-flex align-items-center gap-2 text-muted small text-decoration-none contact-link-item" title="Call ${item.phone}">
          <span class="info-pill bg-primary bg-opacity-10 text-primary">
            <i class="fa-solid fa-phone"></i>
          </span>
          <span class="fw-medium">${item.phone}</span>
        </a>
      `;

      var emailLinkHTML = item.email
        ? `<a href="mailto:${item.email}" class="d-flex align-items-center gap-2 mb-2 text-muted small text-decoration-none contact-link-item" title="Email ${item.email}">
            <span class="info-pill bg-purple-soft text-purple"><i class="fa-solid fa-envelope"></i></span>
            <span class="text-truncate">${item.email}</span>
          </a>`
        : "";

      var addressHTML = item.address
        ? `<div class="d-flex align-items-center gap-2 text-muted small">
            <span class="info-pill bg-success bg-opacity-10 text-success"><i class="fa-solid fa-location-dot"></i></span>
            <span class="text-truncate">${item.address}</span>
          </div>`
        : "";

      cardsHTML += `
        <div class="col-md-6">
          <div id="contactCard_${realIndex}" class="card contact-card ${cardHoverClass} rounded-4 shadow-sm h-100">
            <div class="card-body p-3">
              <div class="d-flex align-items-center gap-3 mb-3">
                <div class="position-relative">
                  <div class="contact-avatar text-white rounded-3 d-flex align-items-center justify-content-center">
                    ${initials}
                  </div>
                  ${favBadge}
                  ${emergBadge}
                </div>
                <div>
                  <h6 class="fw-bold mb-1 text-dark">${item.name}</h6>
                  ${phoneLinkHTML}
                </div>
              </div>

              <div class="mb-3">
                ${emailLinkHTML}
                ${addressHTML}
              </div>

              <div class="d-flex flex-wrap gap-2 mb-2">
                <span class="badge tag-friends rounded-2 px-2 py-1">${item.group}</span>
                ${emergTag}
              </div>
            </div>

            <div class="card-footer bg-light bg-opacity-50 border-top px-3 py-2 d-flex justify-content-between align-items-center">
              <div class="d-flex gap-2">
                <a href="tel:${item.phone}" class="card-action-btn btn-call text-decoration-none" title="Call ${item.phone}">
                  <i class="fa-solid fa-phone"></i>
                </a>
                ${
                  item.email
                    ? `<a href="mailto:${item.email}" class="card-action-btn btn-mail text-decoration-none" title="Email ${item.email}">
                        <i class="fa-solid fa-envelope"></i>
                      </a>`
                    : ""
                }
              </div>

              <div class="d-flex gap-1">
                <button
                  id="favBtn_${realIndex}"
                  type="button"
                  onclick="toggleFavorite(${realIndex})"
                  class="card-action-btn btn-fav-icon ${item.isFav ? "active" : ""}"
                  title="Favorite"
                >
                  <i class="fa-solid fa-star"></i>
                </button>
                <button
                  id="emergBtn_${realIndex}"
                  type="button"
                  onclick="toggleEmergency(${realIndex})"
                  class="card-action-btn btn-emerg-icon ${item.isEmerg ? "active" : ""}"
                  title="Emergency"
                >
                  <i class="fa-solid fa-heart-pulse"></i>
                </button>
                <button
                  id="editBtn_${realIndex}"
                  type="button"
                  onclick="prepareEdit(${realIndex})"
                  class="card-action-btn btn-edit-icon"
                  title="Edit"
                >
                  <i class="fa-solid fa-pen"></i>
                </button>
                <button
                  id="deleteBtn_${realIndex}"
                  type="button"
                  onclick="askDelete(${realIndex})"
                  class="card-action-btn btn-delete-icon"
                  title="Delete"
                >
                  <i class="fa-solid fa-trash"></i>
                </button>
              </div>
            </div>
          </div>
        </div>
      `;
    }
  }

  contactsContainer.innerHTML = cardsHTML;
}

function updateStatsAndSidebars() {
  var favContacts = contactsList.filter(function (c) {
    return c.isFav === true;
  });

  var emergContacts = contactsList.filter(function (c) {
    return c.isEmerg === true;
  });

  totalCount.innerHTML = contactsList.length;
  subtitleCount.innerHTML = contactsList.length;
  favCount.innerHTML = favContacts.length;
  emergCount.innerHTML = emergContacts.length;

  if (favContacts.length === 0) {
    favListContainer.innerHTML = '<p class="text-muted small text-center my-4">No favorites yet</p>';
  } else {
    var favHTML = "";
    for (var i = 0; i < favContacts.length; i++) {
      var favItem = favContacts[i];
      favHTML += `
        <div class="mini-contact-item fav-item rounded-3 p-2 mb-2 d-flex align-items-center justify-content-between">
          <div class="d-flex align-items-center gap-2">
            <div class="mini-avatar text-white rounded-3 d-flex align-items-center justify-content-center">
              ${getInitials(favItem.name)}
            </div>
            <div>
              <h6 class="small fw-bold mb-0 text-dark">${favItem.name}</h6>
              <a href="tel:${favItem.phone}" class="text-muted text-decoration-none contact-link-item" style="font-size: 11px" title="Call ${favItem.phone}">${favItem.phone}</a>
            </div>
          </div>
          <a href="tel:${favItem.phone}" class="card-action-btn btn-call text-decoration-none" title="Call ${favItem.phone}">
            <i class="fa-solid fa-phone"></i>
          </a>
        </div>
      `;
    }
    favListContainer.innerHTML = favHTML;
  }

  if (emergContacts.length === 0) {
    emergListContainer.innerHTML = '<p class="text-muted small text-center my-4">No emergency contacts</p>';
  } else {
    var emergHTML = "";
    for (var j = 0; j < emergContacts.length; j++) {
      var emergItem = emergContacts[j];
      emergHTML += `
        <div class="mini-contact-item emerg-item rounded-3 p-2 mb-2 d-flex align-items-center justify-content-between">
          <div class="d-flex align-items-center gap-2">
            <div class="mini-avatar text-white rounded-3 d-flex align-items-center justify-content-center">
              ${getInitials(emergItem.name)}
            </div>
            <div>
              <h6 class="small fw-bold mb-0 text-dark">${emergItem.name}</h6>
              <a href="tel:${emergItem.phone}" class="text-muted text-decoration-none contact-link-item" style="font-size: 11px" title="Call ${emergItem.phone}">${emergItem.phone}</a>
            </div>
          </div>
          <a href="tel:${emergItem.phone}" class="card-action-btn btn-delete-icon bg-danger bg-opacity-10 text-danger text-decoration-none" title="Call ${emergItem.phone}">
            <i class="fa-solid fa-phone"></i>
          </a>
        </div>
      `;
    }
    emergListContainer.innerHTML = emergHTML;
  }
}

function toggleFavorite(index) {
  if (contactsList[index]) {
    contactsList[index].isFav = !contactsList[index].isFav;
    saveToStorage();
    renderAllUI();
  }
}

function toggleEmergency(index) {
  if (contactsList[index]) {
    contactsList[index].isEmerg = !contactsList[index].isEmerg;
    saveToStorage();
    renderAllUI();
  }
}

function prepareEdit(index) {
  if (!contactsList[index]) return;

  currentUpdateIndex = index;
  var item = contactsList[index];

  contactNameInput.value = item.name;
  contactPhoneInput.value = item.phone;
  contactEmailInput.value = item.email || "";
  contactAddressInput.value = item.address || "";
  contactGroupSelect.value = item.group || "Friends";
  contactNotesInput.value = item.notes || "";
  contactFavCheckbox.checked = Boolean(item.isFav);
  contactEmergCheckbox.checked = Boolean(item.isEmerg);

  nameErrorMsg.classList.add("d-none");
  phoneErrorMsg.classList.add("d-none");

  contactModalTitle.innerHTML = "Update Contact";
  saveContactBtn.innerHTML = '<i class="fa-solid fa-check me-1"></i> Update Contact';
  contactModal.show();
}

function askDelete(index) {
  if (!contactsList[index]) return;
  currentDeleteIndex = index;
  deleteContactName.innerHTML = contactsList[index].name;
  deleteConfirmModal.show();
}

confirmDeleteBtn.onclick = function () {
  if (currentDeleteIndex !== -1 && contactsList[currentDeleteIndex]) {
    contactsList.splice(currentDeleteIndex, 1);
    currentDeleteIndex = -1;
    saveToStorage();
    renderAllUI();
    forceCloseModal(deleteConfirmModal, deleteConfirmModalEl);
  }
};

searchInput.oninput = function () {
  renderAllUI();
};

totalStatCard.onclick = function () {
  activeFilterType = "all";
  renderAllUI();
};

favStatCard.onclick = function () {
  activeFilterType = activeFilterType === "fav" ? "all" : "fav";
  renderAllUI();
};

emergStatCard.onclick = function () {
  activeFilterType = activeFilterType === "emerg" ? "all" : "emerg";
  renderAllUI();
};

function saveToStorage() {
  localStorage.setItem("contactsData", JSON.stringify(contactsList));
}

function clearForm() {
  contactNameInput.value = "";
  contactPhoneInput.value = "";
  contactEmailInput.value = "";
  contactAddressInput.value = "";
  contactGroupSelect.value = "Friends";
  contactNotesInput.value = "";
  contactFavCheckbox.checked = false;
  contactEmergCheckbox.checked = false;
  nameErrorMsg.classList.add("d-none");
  phoneErrorMsg.classList.add("d-none");
}
