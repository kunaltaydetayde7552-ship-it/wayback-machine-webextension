// exclude-list.js

// from 'utils.js'
/*   global defaultAutoExcludeList, defaultProbeExcludeList, isNotExcludedUrl, cropPrefix */

const isProbeExcludeList = new URLSearchParams(window.location.search).get('type') === 'probe'
const excludeStorageKey = isProbeExcludeList ? 'probe_exclude_list' : 'auto_exclude_list'
const defaultExcludeList = isProbeExcludeList ? defaultProbeExcludeList : defaultAutoExcludeList

// Removes focus outline on mouse click, while keeping during keyboard use.
function clearFocus() {
  document.activeElement.blur()
}

function closeWindow() {
  window.close()
}

// Fills textarea with URL pattern array of strings.
function fillTextArea(elist) {
  const text = elist.join('\n')
  document.getElementById('exclude-list-area').value = text
}

// Reads exclude list of URL patterns from storage then fills textarea.
function loadExcludeList() {
  chrome.storage.local.get([excludeStorageKey], (items) => {
    if ((excludeStorageKey in items) && items[excludeStorageKey]) {
      fillTextArea(items[excludeStorageKey])
    } else {
      // use a default list of excluded URLs
      fillTextArea(defaultExcludeList)
    }
  })
}

// Saves exclude list from textarea to storage.
function saveExcludeListAndClose() {
  const text = document.getElementById('exclude-list-area').value
  const lines = text.split('\n')
  let urlSet = new Set()
  // crop schemes from every URL and skip duplicates
  for (let line of lines) {
    if (isNotExcludedUrl(line)) {
      const curl = cropPrefix(line)
      if (curl) { urlSet.add(curl) }
    }
  }
  // save the modified list
  const exlist = Array.from(urlSet)
  chrome.storage.local.set({ [excludeStorageKey]: exlist }, () => {
    closeWindow()
  })
}

function resetExcludeList() {
  fillTextArea(defaultExcludeList)
}

function clearExcludeList() {
  fillTextArea([])
}

// onload
$(function() {
  if (isProbeExcludeList) {
    $('#main-title').text('Exclude URLs from Wayback checks')
    $('#main-info').text('Enter URL patterns below to prevent automatic Wayback availability and count requests.')
  }
  $('.btn').click(clearFocus)
  $('#clear-btn').click(clearExcludeList)
  $('#reset-btn').click(resetExcludeList)
  $('#cancel-btn').click(closeWindow)
  $('#save-btn').click((e) => {
    saveExcludeListAndClose()
  })
  loadExcludeList()
})
