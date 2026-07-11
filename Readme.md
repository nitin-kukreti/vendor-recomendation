1. Project Architecture

I  use  simple archeture as application as simple   

2. Database Design 
  use postres sql 
  used two table   1. Vendor 
                   2. Contract 
                   
   use typeorm for database modeling  

3. API Design 
    vendor related api  
    GET /vendor to get all vendors pagination 
    POST  /vendor to create a vendor 
    GET /vendor/:vendorId to get a vendor 
    GET /vendor/:vendorId/attach-meta to attach meta to a vendor 

    contract related api 
    GET /contract to get all contracts pagination 
    POST /contract to create a contract 
    GET /contract/:contractId to get a contract 
    GET /contract/:contractId/recommendation to get all recommendations for a contract pagenated 
    GET /contract/:contractId/compare-vendors to compare vendors for a contract 

4. Recommendation Logic 
   I used ratting based recommendation system 
   vendor must be a same category as contract 
   vendor must be a active 
   vendor must be a same location as contract 
   sort vendor as per there rating in desc order

5. AI Usage 
    
    did not used ai just use ratting based logice to compare vendor for particular contract becuase that will be long have to create account and get apikey to make thing simple I have not included it


6. Assumptions 
    1. I assume we will only consider those vendor which are in same location as contract 
    2. I assume we can only give contract to those vendor which are currently active 
    3. I have not included contract assinge and past history how well vendor performed in past 

7. Trade-offs 
    1. Have make very simple archinget no controller not service just simple controller for now 
    2. For now I have not implemented migration roll back 
    3. If any migration got fail have to manuly change version in database and mark dirty as false 
    



    

  