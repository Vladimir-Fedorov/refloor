(function () {
  var form = document.getElementById('calc-form')
  var roomShapeInputs = document.querySelectorAll('input[name="room-shape"]')
  var lengthInput = document.getElementById('length')
  var widthInput = document.getElementById('width')
  var customSegmentsDiv = document.getElementById('custom-segments')
  var segmentsList = document.getElementById('segments-list')
  var addSegmentBtn = document.getElementById('add-segment')
  var materialInputs = document.querySelectorAll('input[name="material-type"]')
  var installationSelect = document.getElementById('installation-method')
  var resultsDiv = document.getElementById('results')
  var resetBtn = document.getElementById('reset-btn')

  var roomAreaSpan = document.getElementById('room-area')
  var stockPercentageSpan = document.getElementById('stock-percentage')
  var stockAreaSpan = document.getElementById('stock-area')
  var totalMaterialSpan = document.getElementById('total-material')
  var totalPackageAreaSpan = document.getElementById('total-package-area')
  var packageQuantitySpan = document.getElementById('package-quantity')
  var packagePriceSpan = document.getElementById('package-price')
  var totalCostSpan = document.getElementById('total-cost')

  if (!form) return

  init()

  function init() {
    roomShapeInputs.forEach(function(input) {
      input.addEventListener('change', handleRoomShapeChange)
    })

    materialInputs.forEach(function(input) {
      input.addEventListener('change', calculate)
    })

    if (addSegmentBtn) {
      addSegmentBtn.addEventListener('click', addSegment)
    }

    if (resetBtn) {
      resetBtn.addEventListener('click', resetAll)
    }

    // Расчеты при изменении полей ввода
    var inputs = form.querySelectorAll('input, select')
    inputs.forEach(function(input) {
      input.addEventListener('input', calculate)
      input.addEventListener('change', calculate)
    })

    calculate()
  }

  //  Обработчик изменения формы комнаты
  function handleRoomShapeChange() {
    var selectedShape = document.querySelector('input[name="room-shape"]:checked').value
    
    if (selectedShape === 'rectangle') {
      customSegmentsDiv.classList.add('segments--hidden')
    } else if (selectedShape === 'custom') {
      customSegmentsDiv.classList.remove('segments--hidden')
      // Если сегментов нет, добавляем первый
      if (segmentsList.children.length === 0) {
        addSegment()
      }
    }
    calculate()
  }

  //  Добавляет новый сегмент для расчета площади
  function addSegment() {
    var segmentDiv = document.createElement('div')
    segmentDiv.className = 'segments__item segment'
    
    // Проверяем, является ли это первым сегментом
    var isFirstSegment = segmentsList.children.length === 0
    var removeButtonHtml = isFirstSegment ? '' : '<button type="button" class="segment__remove">Удалить</button>'
    
    // Создаем HTML для нового сегмента
    segmentDiv.innerHTML = `
      <div class="field">
        <label class="field__label">Длина сегмента (м)</label>
        <input type="number" class="segment__length field__input" step="0.01" min="0">
      </div>
      <div class="field">
        <label class="field__label">Ширина сегмента (м)</label>
        <input type="number" class="segment__width field__input" step="0.01" min="0">
      </div>
      ${removeButtonHtml}
    `
    
    // Добавляем сегмент в список
    segmentsList.appendChild(segmentDiv)
    
    // Добавляем обработчики событий
    var lengthInput = segmentDiv.querySelector('.segment__length')
    var widthInput = segmentDiv.querySelector('.segment__width')
    var removeBtn = segmentDiv.querySelector('.segment__remove')
    
    // Обработчики для полей ввода
    lengthInput.addEventListener('input', calculate)
    widthInput.addEventListener('input', calculate)
    
    if (removeBtn) {
      removeBtn.addEventListener('click', function() {
        segmentDiv.remove()
        calculate()
      })
    }
    
    calculate()
  }

  
  //  Вычисляет общую площадь помещения
  function calculateRoomArea() {
    var selectedShape = document.querySelector('input[name="room-shape"]:checked').value
    var area = 0

    if (selectedShape === 'rectangle') {
      var length = parseFloat(lengthInput.value || 0)
      var width = parseFloat(widthInput.value || 0)
      area = length * width
    } else if (selectedShape === 'custom') {
      // Для нескольких сегментов
      var mainLength = parseFloat(lengthInput.value || 0)
      var mainWidth = parseFloat(widthInput.value || 0)
      area = mainLength * mainWidth
      var segments = document.querySelectorAll('.segment')
      segments.forEach(function(segment) {
        var segLength = parseFloat(segment.querySelector('.segment__length').value || 0)
        var segWidth = parseFloat(segment.querySelector('.segment__width').value || 0)
        area += segLength * segWidth
      })
    }

    return area
  }

  function calculate() {
    var roomArea = calculateRoomArea()
    var packageArea = 0
    var packagePrice = 0
    var installationStockPercentage = 0

    // Получаем данные упаковки материала
    var selectedMaterial = document.querySelector('input[name="material-type"]:checked')
    if (selectedMaterial) {
      packageArea = parseFloat(selectedMaterial.getAttribute('data-package-area') || 0)
      packagePrice = parseFloat(selectedMaterial.getAttribute('data-package-price') || 0)
    }

    // Получаем процент запаса от способа укладки
    if (installationSelect.selectedIndex > 0) {
      var selectedOption = installationSelect.options[installationSelect.selectedIndex]
      installationStockPercentage = parseFloat(selectedOption.getAttribute('data-stock') || 0)
    }

    // Выполняем расчет только при заполнении всех обязательных полей
    if (roomArea > 0 && packageArea > 0 && packagePrice > 0 && installationStockPercentage > 0) {
      // Вычисляем площадь запаса
      var stockArea = roomArea * (installationStockPercentage / 100)

      // Вычисляем общую площадь материала
      var totalMaterial = parseFloat((roomArea + stockArea).toFixed(2))

      // Вычисляем количество упаковок
      var packageQuantity = Math.ceil(totalMaterial / packageArea)

      // Вычисляем общую площадь в упаковках
      var totalPackageArea = parseFloat((packageQuantity * packageArea).toFixed(2))

      // Вычисляем общую стоимость
      var totalCost = packageQuantity * packagePrice

      // Обновляем интерфейс с результатами
      updateResults(roomArea, installationStockPercentage, stockArea, totalMaterial, totalPackageArea, packageQuantity, packagePrice, totalCost)
    } else {
      // Скрываем результаты, если не все поля заполнены
      resultsDiv.classList.add('results--hidden')
    }
  }

  // Обновление отображение результатов расчета
  function updateResults(roomArea, installationStockPercentage, stockArea, totalMaterial, totalPackageArea, packageQuantity, packagePrice, totalCost) {
    // Обновляем значения в интерфейсе
    if (roomAreaSpan) roomAreaSpan.textContent = roomArea.toFixed(2) + ' м²'
    if (stockPercentageSpan) stockPercentageSpan.textContent = installationStockPercentage
    if (stockAreaSpan) stockAreaSpan.textContent = stockArea.toFixed(2) + ' м²'
    if (totalMaterialSpan) totalMaterialSpan.textContent = totalMaterial.toFixed(2) + ' м²'
    if (totalPackageAreaSpan) totalPackageAreaSpan.textContent = totalPackageArea.toFixed(2) + ' м²'
    if (packageQuantitySpan) packageQuantitySpan.textContent = packageQuantity + ' шт.'
    if (packagePriceSpan) packagePriceSpan.textContent = packagePrice.toLocaleString() + ' ₽'
    if (totalCostSpan) totalCostSpan.textContent = totalCost.toLocaleString() + ' ₽'

    // Показываем результаты
    resultsDiv.classList.remove('results--hidden')
  }

  // Сброс
  function resetAll() {
    document.querySelector('input[name="room-shape"][value="rectangle"]').checked = true
    lengthInput.value = ''
    widthInput.value = ''
    customSegmentsDiv.classList.add('segments--hidden')
    segmentsList.innerHTML = ''
    materialInputs.forEach(function(input) {
      input.checked = false
    })
    installationSelect.selectedIndex = 0
    resultsDiv.classList.add('results--hidden')

    calculate()
  }

})()