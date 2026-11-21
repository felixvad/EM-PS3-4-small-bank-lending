*********************************************************************
Replication Instructions for "Small Bank Lending in the era of Fintech and Shadow Banks: a sideshow?" by Begley & Srinivasan

Please see Section 2 (Data and Summary Statistics) for more details. All data used in the paper is constructed from publicly available data sources.

Data files:
(1)   CountyShares_2008_2015_RegShocks.dta 
(2)   LenderClassVars.dta
(3)	  CountyLevelVars.dta	 
(4)   LenderCountyYear_2008_2015.dta	

Code files:
(6)   AggShares_and_Incidence_of_Shocks.do	
(7)	  CountyLevelTests.do	
(8)	  LenderLevelTests.do	

Throughout the code suffixes have the following convention:
		varname_1 refers to Big4
		varname_23 refers to Large banks (over $50mn)
		varname_4 refers to Intermediate banks ($10bn - $50bn)
		varname_7 refers to Small banks (less than $10bn)
		varname_8 refers to Credit Unions
		varname_9 refers to Shadow Banks
		varname_10 refers to Fintech
************************************************************************


02_AggShares_and_Incidence_of_Shocks.do produces:
	Figures 1, 2, and 7 in the paper. 

03_CountyLevelTests.do produces:
	Figures 3, 4, 5, 6 
	Tables 1 to 8 
	Appendix Tables A.1 to A.3 


04_LenderLevelTests.do produces:
	Table A.4 

	Test Test