chrome.storage.local.get("props", function (item) {
  let greenHighlight = "#cde1c9";
  let redHighlight = "#ffc0c0";
  let orangeHighlight = "#ffe0c0";
  setInterval(() => {
    if (item?.props?.checked === false) {
      return;
    }
	
	/**
	 * Option Strategy Builder Page
	 **/
	let expirationText = document.getElementsByClassName("form-expiration")[0]?.getElementsByClassName("binding-val")[0]?.innerText || undefined;
	if(expirationText) {
		expirationText = expirationText.replace(" AM", "").replace(" PM", "");
	}
	
	let gridRowHeader = document.getElementsByClassName("grid-row header")[0];
	if(gridRowHeader) {
		gridRowHeader.children[2].innerHTML = "PPD";
	}
	
	let gridRows = document.getElementsByClassName("osb-grid")[0]?.getElementsByClassName("grid-row") || undefined;
	
	for(let i = 0; gridRows && i < gridRows.length; i++) {
		let selectedRow = gridRows[i] || undefined;
		let premiumText = selectedRow?.getElementsByTagName("div")[1]?.innerText || undefined;
		
		if(selectedRow && selectedRow.children.length <= 11 && expirationText && premiumText) {			
			let {dte, tradingDTE, premium} = getDTEsAndPremium(expirationText, premiumText);
			
			if(isNaN(dte) || isNaN(tradingDTE) || isNaN(premium)) {
				selectedRow.children[2].innerHTML = "--";
			} else {
				let ppd = calculatePPD(premium, tradingDTE);
				let strike = Number(selectedRow.children[0].innerText);
				let backgroundColor = "";
				if(ppd / strike > .1) {
					backgroundColor = greenHighlight;
				}
				selectedRow.children[2].innerHTML = "<div style='background-color: " + backgroundColor + "; padding-left: 10px;'>$" + ppd + "/day</div>";
			}
		}
	}
	/**/
	
	/**
	 * Option Chain Page
	 **/
	let expirationDates = document.getElementsByClassName("expiration-date");
	
	let singleDate = expirationDates.length ? true : false;
	for(let i = 1; i < expirationDates.length; i++) {
		if(expirationDates[i-1]?.innerText != expirationDates[i]?.innerText) {
			singleDate = false;
		}
	}
	
	if(singleDate) {	
		let STRIKE_INDEX = "Strike";
		let BID_INDEX = "Bid";
		let PPD_INDEX = "Last";
		let TV_INDEX = "Time value";
		let IV_INDEX = "Implied volatility";
		let DELTA_INDEX = "Delta";
		let THETA_INDEX = "Theta";
		let GAMMA_INDEX = "Gamma";
		let VEGA_INDEX = "Vega";
		let RHO_INDEX = "Rho";
		
		let hm = {};
		let headerCellText = document.getElementsByClassName("ag-header-cell-text");
		
		for(let i = 0; i < headerCellText.length; i++) {
			let ht = headerCellText[i].innerText;
			if(ht == "PPD") {
				ht = PPD_INDEX;
			}
			hm[ht] = i;
		}
		
		let optionStrategy = document.getElementsByClassName("binding-val")[0]?.innerText;
		if(optionStrategy == "Puts") {		
			let headerRow = document.getElementsByClassName("ag-header-row ag-header-row-column")[0];
			headerRow.children[hm[PPD_INDEX]].getElementsByClassName("ag-header-cell-text")[0].innerHTML = "PPD";
		} else {
			return;
		}
		
		let expirationText = expirationDates[0]?.innerText || undefined;
		if(expirationText) {
			expirationText = expirationText.replace("(W)", "").replace("PM", "").replace("(M)", "").replace("AM", "");
		}
		
		// set max theta and time value, used later for calculating and highlighting max theta and time value
		let maxTimeValue = 0;
		let minIvValue = 100;
		let maxTheta = 0;
		let midDelta = 0;
		let maxGamma = 0;
		let maxVega = 0;
		let maxRho = 0;

		let gridRows = document.getElementsByClassName("ag-center-cols-container")[0].getElementsByClassName("ag-row ag-row-level-1") || undefined;
		
		// pre iterate through row to find the max theta
		for(let i = 0; gridRows && i < gridRows.length; i++) {
			let selectedRow = gridRows[i] || undefined;
			
			if(selectedRow && selectedRow.children.length > 0) {
				let timeValue = Math.abs(Number(selectedRow.children[hm[TV_INDEX]]?.innerText)) || undefined;
				let ivValue = Math.abs(Number(selectedRow.children[hm[IV_INDEX]]?.innerText.replace("%", ""))) || undefined;
				let theta = Math.abs(Number(selectedRow.children[hm[THETA_INDEX]]?.innerText)) || undefined;
				let delta = Math.abs(Number(selectedRow.children[hm[DELTA_INDEX]]?.innerText)) || undefined;
				let gamma = Math.abs(Number(selectedRow.children[hm[GAMMA_INDEX]]?.innerText)) || undefined;
				let vega = Math.abs(Number(selectedRow.children[hm[VEGA_INDEX]]?.innerText)) || undefined;
				let rho = Math.abs(Number(selectedRow.children[hm[RHO_INDEX]]?.innerText)) || undefined;
					
				if(theta > maxTheta) {
					maxTheta = theta;
				}
				
				if(timeValue > maxTimeValue) {
					maxTimeValue = timeValue;
				}
				
				if(ivValue < minIvValue) {
					minIvValue = ivValue;
				}
				
				if(Math.abs(.5 - delta) < Math.abs(.5 - midDelta)) {
					midDelta = delta;
				}
				
				if(gamma > maxGamma) {
					maxGamma = gamma;
				}
				
				if(vega > maxVega) {
					maxVega = vega;
				}
				
				if(rho > maxRho) {
					maxRho = rho;
				}
			}
		}
		
		for(let i = 0; gridRows && i < gridRows.length; i++) {
			let selectedRow = gridRows[i] || undefined;
			let premiumText = selectedRow?.getElementsByTagName("div")[hm[BID_INDEX]]?.innerText?.replace("Sell at ", "") || undefined;
			
			if(selectedRow && selectedRow.children.length > 0 && expirationText && premiumText) {
				let {dte, tradingDTE, premium} = getDTEsAndPremium(expirationText, premiumText);
				
				if(isNaN(dte) || isNaN(tradingDTE) || isNaN(premium)) {
					selectedRow.children[hm[PPD_INDEX]].innerHTML = "--";
				} else {
					let ppd = calculatePPD(premium, tradingDTE);
					let strike = Number(selectedRow.children[hm[STRIKE_INDEX]]?.innerText) || undefined;
					let timeValue = Math.abs(Number(selectedRow.children[hm[TV_INDEX]]?.innerText)) || undefined;
					let ivValue = Math.abs(Number(selectedRow.children[hm[IV_INDEX]]?.innerText.replace("%", ""))) || undefined;
					let delta = Math.abs(Number(selectedRow.children[hm[DELTA_INDEX]]?.innerText)) || undefined;
					let theta = Math.abs(Number(selectedRow.children[hm[THETA_INDEX]]?.innerText)) || undefined;
					let gamma = Math.abs(Number(selectedRow.children[hm[GAMMA_INDEX]]?.innerText)) || undefined;
					let vega = Math.abs(Number(selectedRow.children[hm[VEGA_INDEX]]?.innerText)) || undefined;
					let rho = Math.abs(Number(selectedRow.children[hm[RHO_INDEX]]?.innerText)) || undefined;
					
					selectedRow.children[hm[PPD_INDEX]].innerHTML = "<div>$" + ppd + "</div>";
					
					if(ppd / strike > .1) {
						selectedRow.children[hm[PPD_INDEX]].style.backgroundColor = greenHighlight;
					}
					
					if(theta == maxTheta) {
						selectedRow.children[hm[THETA_INDEX]].style.backgroundColor = greenHighlight;
					} else if(theta < maxTheta / 10) {
						selectedRow.children[hm[THETA_INDEX]].style.backgroundColor = redHighlight;
					} else if(theta < maxTheta / 2) {
						selectedRow.children[hm[THETA_INDEX]].style.backgroundColor = orangeHighlight;
					}
					
					if(timeValue == maxTimeValue) {
						selectedRow.children[hm[TV_INDEX]].style.backgroundColor = greenHighlight;
					} else if(timeValue < maxTimeValue / 10) {
						selectedRow.children[hm[TV_INDEX]].style.backgroundColor = redHighlight;
					} else if(timeValue < maxTimeValue / 2) {
						selectedRow.children[hm[TV_INDEX]].style.backgroundColor = orangeHighlight;
					}
					
					if(ivValue == minIvValue) {
						selectedRow.children[hm[IV_INDEX]].style.backgroundColor = greenHighlight;
					} else if(ivValue > minIvValue * 1.5) {
						selectedRow.children[hm[IV_INDEX]].style.backgroundColor = orangeHighlight;
					}
					
					if(delta == midDelta) {
						selectedRow.children[hm[DELTA_INDEX]].style.backgroundColor = greenHighlight;
					} else if(delta > 0.9 || delta < 0.1) {
						selectedRow.children[hm[DELTA_INDEX]].style.backgroundColor = redHighlight;
					} else if(delta > 0.75 || delta < 0.25) {
						selectedRow.children[hm[DELTA_INDEX]].style.backgroundColor = orangeHighlight;
					}
					
					if(gamma == maxGamma) {
						selectedRow.children[hm[GAMMA_INDEX]].style.backgroundColor = greenHighlight;
					} else if(gamma < maxGamma / 10) {
						selectedRow.children[hm[GAMMA_INDEX]].style.backgroundColor = redHighlight;
					} else if(gamma < maxGamma / 2) {
						selectedRow.children[hm[GAMMA_INDEX]].style.backgroundColor = orangeHighlight;
					}
					
					if(vega == maxVega) {
						selectedRow.children[hm[VEGA_INDEX]].style.backgroundColor = greenHighlight;
					} else if(vega < maxVega / 10) {
						selectedRow.children[hm[VEGA_INDEX]].style.backgroundColor = redHighlight;
					} else if(vega < maxVega / 2) {
						selectedRow.children[hm[VEGA_INDEX]].style.backgroundColor = orangeHighlight;
					}
					
					if(rho == maxRho) {
						selectedRow.children[hm[RHO_INDEX]].style.backgroundColor = greenHighlight;
					} else if(rho < maxRho / 10) {
						selectedRow.children[hm[RHO_INDEX]].style.backgroundColor = redHighlight;
					} else if(rho < maxRho / 2) {
						selectedRow.children[hm[RHO_INDEX]].style.backgroundColor = orangeHighlight;
					}
				}
			}
		}
	}
	/**/
	
	/**
	 * Positions Page
	 **/
	let titleElement = document.getElementsByClassName("portfolio-dashboard__container-content--title")[0];
	if(titleElement 
		&& (titleElement.innerHTML.indexOf("SPY PPD") >= 0 
			|| titleElement.innerHTML.indexOf("IWM PPD") >= 0 
			|| titleElement.innerHTML.indexOf("SPY Month") >= 0 
			|| titleElement.innerHTML.indexOf("IWM Month") >= 0)) {
		let leftRows = document.getElementsByClassName("ag-pinned-left-cols-container")[0]?.getElementsByClassName("ag-row");
		let rightRows = document.getElementsByClassName("ag-center-cols-container")[0]?.getElementsByClassName("ag-row");
		
		let optionIndexes = [];
		let optionStrikes = [];
		let optionDates = [];
		for(let i = 0; leftRows && i < leftRows.length; i++) {
			let name = leftRows[i].getElementsByClassName("posweb-cell-symbol-name_container")[0];
			let description = leftRows[i].getElementsByClassName("posweb-cell-symbol-description")[0];
			if(description) {
				let strike = Number(name.innerHTML.split(" ")[1]);
				let date = new Date(description.innerHTML);
				if(date != "Invalid Date" && !isNaN(strike)) {
					optionIndexes.push(i);
					optionStrikes.push(strike);
					optionDates.push(description.innerHTML);
				}
			}
		}
		
		for(let i = 0; rightRows && i < optionIndexes.length; i++) {
			let rowIndex = optionIndexes[i];
			let row = rightRows[rowIndex];
			
			let curVal = row.querySelector("[col-id='curVal']").innerText;
			let qty = row.querySelector("[col-id='qty']").innerText;
			let fifTwo = row.querySelector("[col-id='fifTwo']");
			
			curVal = Number(curVal.replace("$", "").replace(",", ""));
			qty = Number(qty);
			let {dte, tradingDTE} = getDTEsAndPremium(optionDates[i], "");
	
			let remainingPPD = calculatePPD((curVal / qty) / 100, tradingDTE);
			
			if(tradingDTE < 1) {
				leftRows[rowIndex].style.backgroundColor = redHighlight;
			}
			
			if(remainingPPD * 11 < optionStrikes[i]) {
				fifTwo.style.backgroundColor = greenHighlight;
			}
			
			fifTwo.getElementsByClassName("posweb-cell-fifty_two_week_range_container")[0].innerText = "$" + remainingPPD + "/day";
		}
		
		for(let i = 0; rightRows && i < rightRows.length; i++) {
			let row = rightRows[i];
			let qty = row.querySelector("[col-id='qty']")?.innerText || "0";
			let totGLPct = row.querySelector("[col-id='totGLPct']")?.innerText || "0";
			
			qty = Number(qty);
			totGLPct = Number(totGLPct.replace("+", "").replace("%", ""));
			
			if(qty >= 100 && totGLPct > 0) {
				row.querySelector("[col-id='totGLPct']").style.backgroundColor = greenHighlight;
			}
		}
	}
	/**/
  }, 1000);
  let getDTEsAndPremium = (expirationText, premiumText) => {
		let today = new Date();
		today.setHours(0);
		today.setMinutes(0);
		today.setSeconds(0);
		let expirationDate = new Date(expirationText);
		expirationDate.setHours(0);
		expirationDate.setMinutes(0);
		expirationDate.setSeconds(0);
		
		let dte = Math.round((expirationDate - today)/(24*60*60*1000)) + 1;
		let premium = Number(premiumText.replace("$", "").replace(" ", ""));
		
		let dteAdjustment = today.getDay() - 1;
		let adjustedDTE = dte + dteAdjustment;
		let tradingDTE = (Math.floor(adjustedDTE / 7) * 5) + (adjustedDTE % 7) - dteAdjustment;
		
		let now = new Date();
		let tradingMinutes = (6 * 60) + 30;
		let tradingStart = (8 * 60) + 30;
		let nowTime = (now.getHours() * 60) + now.getMinutes();
		let adjustedNowTime = nowTime - tradingStart;
		if(adjustedNowTime > 0) {
			if(adjustedNowTime < tradingMinutes) {
				tradingDTE -= adjustedNowTime / tradingMinutes;
			} else {
				tradingDTE -= 1;
			}
		}
		
		return {dte, tradingDTE, premium};
  };
  let calculatePPD = (premium, tradingDTE) => {
		let ppd = (premium * 100) / tradingDTE;
		if(ppd > 10) {
			ppd = Math.floor(ppd);
		} else {
			ppd = ppd.toFixed(2);
		}
		
		return ppd;
  };
});
