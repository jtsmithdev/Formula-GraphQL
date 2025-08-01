# formula-graphql

Graphql server for classifying, storage and retrieval of content

[See tutorial on Medium](https://medium.com/@th.guibert/basic-apollo-express-graphql-api-with-typescript-2ee021dea2c)

## Package install
  - yarn install

## How to execute this project
  - yarn run start:dev

## How to build, execute and test
  - yarn run build
  - yarn run start
  - yarn test

----

That is time running your project now. Please click [here](http://localhost:3001/graphql).

You can execute the queries you want

-----

## The list of possible queries
Here is queries for role collection

### Roles

Roles are used to assign a set of permissions to a logged in user. The only role at this time is the "creator" role which allows created, read, update and delete of all end points.

### CRUD for Role collection.
  * create a role
    ```
    Query:
      mutation($role: RoleInput!){
        createRole(role: $role){
          _id
          name
        }
      }

    Variable:
      {
        "role": {
          "name": "<here is role name>"
        }
      }
    ```
  * update a role
    ```
    Query:
      mutation($role: RoleUpdateInput!){
        updateRole(role: $role){
          _id
          name
        }
      }

    Variable:
      {
        "role": {
          "_id": "<here is new role id>",
          "name": "<here is new role name>"
        }
      }
    ```
  * delete a role
    ```
    Query:
      mutation ($_id: String!) {
        deleteRole(_id: $_id)
      }

    Variable:
      {
        "_id":"<here is role id>"
      }
    ```
  * read role
    - get all roles
      ```
      query{
        roles{
          _id
          name
        }
      }
      ```
    - get a role
      ```
      Query:
        query($_id: String!){
          role(_id: $_id){
            _id
            name
          }
        }

      Variable:
        {
          "_id":"<here is role id>"
        }
      ```
And then the time is for user collection
### CRUD for User collection.
  * create a user
    ```
    Query:
      mutation($user:UserInput!){
        createUser(user:$user){
          _id
          name
          roleId
        }
      }

    Variable:
      {
        "user": {
          "name": "<here is user name>",
          "roleId": "<here is role id>"
        }
      }
    ```
  * update a user
    ```
    Query:
      mutation($user:UserUpdateInput!){
        updateUser(user: $user){
          status
          errorCode
          message
          data {
            _id
            name
            roleId
          }
        }
      }
    Variable:
      {
        "user": {
          "_id": "<here is user id>",
          "name": "<here is new username>",
          "roleId": "<here is new role id>"
        }
      }
    ```
## Error Codes
Code | Description
userNotFound | User could not be found
invalidRoleId | Role id could not be found
notAuthorized | User not authorized to make updates
termsNotAccepted | Terms not accepted
unknown | Unknown mongo db error

  * delete a user
    ```
    Query:
      mutation($_id:String!){
        deleteUser(_id: $_id)
      }

    Variable:
      {
        "_id":"<here is user id>"
      }
    ```
  * read user
    - get all roles
      ```
      query{
        users{
          _id
          name
        }
      }
      ```
    - get a role
      ```
      Query:
        query($_id: String!){
          user(_id: $_id){
            _id
            name
          }
        }

      Variable:
        {
          "_id":"<here is user id>"
        }
      ```
    - Get me
      ```
      Query:
        query {
          me {
            _id
            username
            role {
              name
            }
          }
        }
      ```
  * Authentication
     - Login
       ```
       Query:
         mutation login ($login:UserInput!) {
          loginUser(user: $login) {
            _id
            username
            roleId
            role {
              _id
              name
            }
          }
        }

       Variables:
         {
           "login": {
             "username": "usernane",
             "password": "password"
           }
         }
       ```
And then the time is for allow cookie to be set termsaccepted to true
### Query for to allow cookie
  * allow cookie
    ```
    Query:
      mutation($term: TermInput!){
        setTermsAccepted(term: $term){
          accept
        }
      }

    Variable:
      {
        term: {
          "accept": true
        }
      }
    ```
  * disable cookie
    ```
    Query:
      mutation($term: TermInput!){
        setTermsAccepted(term: $term){
          accept
        }
      }

    Variable:
      {
        term: {
          "accept": false
        }
      }
    ```
### Error Status for to allow cookie
  * set cookie fail due to internal server error
  ```
  message: "Internal server error"
  errorCode: "unknown"
  ```
And then the time is for upload image to S3 bucket and retrieve location
### Query for upload image
  * upload image
  ```
  Query:
    mutation($file: Upload!){
      uploadImgToS3(file: $file){
        location
        status
        message
      }
    }

  Variable:
    {
      "file": <here is file>
    }
  ```
### Error Status for upload image
  * upload image when terms not accepted
  ```
  message: "terms not accepted"
  errorCode: "termsNotAccepted"
  ```
And then the time is for convert a image which uploaded to S3 of a formula using math pix api into a latex formula
### Query for convert image
  * convert image
  ```
  Query:
    mutation($img: FormulaOcrInput!){
      convertImgToLatex(img: $img) {
        data {
          _id
          location
          latex
        }
        status
        message
        errorCode
        errorData
      }
    }

  Variable:
    {
      "img": {
        "location": <here is location of image>
      }
    }
  ```
### Error Status for converting image
And then the time is for classify equation which is result from converting image to latex
  * convert image when terms not accepted
  ```
  message: "terms not accepted"
  errorCode: "termsNotAccepted"
  ```
  * API Request fail
  ```
  message: "Could not connect to api"
  ```
  * Logged in user does not have permissions to use external url and bucket not found in url
  ```
  message: "Key not found"
  errorCode: keyNotFound
  ```
  * Get error response from API
  ```
  message: "No formula found"
  errorCode: <API error id>
  errorData: <API error message>
  ```
  [See API error type doc](https://docs.mathpix.com/#error-id-types)
### Query for classify equation
  * classify equation
  ```
  Query:
    mutation($equation: EquationInput!){
      classifyEquation(equation: $equation){
        data {
          latex
          type
        }
        status
        message
        errorCode
        errorData
      }
    }

  Variable:
    {
      "equation" : {
        "latex": <here is latex of formula>
      }
    }
  ```
### Error Status for classify equation
  * classify equation when terms not accepted
  ```
  message: "terms not accepted"
  errorCode: "termsNotAccepted"
  ```
  * no result from API
  ```
  errorCode: "noResults"
  ```
  * API request fail
  ```
  errorCode: "unknown"
  message: <here is external API response error message>
  ```
And then the time is for InputType collection
### Create InputType
  * create a inputType
  ```
  Query:
    mutation($inputType: $CreateInputType){
      createInputType(inputType: $inputType){
        data {
          _id
          name
        }
        status
        message
        errorCode
        errorData
      }
    }

  Variable:
    {
      "inputType": {
        "name": <here is name of inputType>
      }
    }
  ```
  * read inputType
  ```
  Query:
    query($param: InputTypeQueryInput){
      findInputType(param: $parm){
        data{
          _id
          name
        }
        status
        message
        errorCode
        errorData
      }
    }

  Variables:
    {
      "param": {
        "_id": <here is inputType id>
        "name": <here is inputType name>
      }
    }
  ```
### Error Status for create and read inputType
  * create inputType when terms not accepted
  ```
  message: "terms not accepted"
  errorCode: "termsNotAccepted"
  ```
  * create inputType without name field
  ```
  errorCode: "empty-name"
  ```
  * create inputType with duplicated name field
  ```
  errorCode: "duplicate"
  message: "InputType with <here is duplicated value> name value is already exist."
  ```
  * create inputType fail due to mongoDB
  ```
  errorCode: "unKnown"
  message: <here mongoDB error message>
  ```
  * read inputType when terms not accepted
  ```
  message: "terms not accepted"
  errorCode: "termsNotAccepted"
  ```
  * read inputType with invalid inputType id
  ```
  errorCode: "invalid-object-id"
  ```
And then the time is for Content collection
### Create and Update for Content collection
  * create a content
  ```
  Query:
    mutation($content: ContentInput!){
      createContent(content: $content){
        data {
          _id
          name
          inputTypeId
          content
          language
          summary
          relatedContents
        }
        status
        message
        errorCode
        errorData
      }
    }

  Variable:
    {
      "content": {
        "name": <here is name of content>
        "inputTypeId": <here is inputType id>
        "content": <here is content>
        "language": <here is language of content>
        "summary": <here is summary of content>
        "relatedContents": [
          <here is content id>
          ...
        ]
      }
    }
  ```
  * update a content
  ```
  Query:
    mutation(content: ContentUpdateInput!){
      updateContent(content: $content){
        data {
          _id
          name
          inputTypeId
          content
          language
          summary
          relatedContents
        }
        status
        message
        errorCode
        errorData
      }
    }

  Variable:
    {
      "content": {
        "_id": <here is content id>
        "name": <here is name of content>
        "inputTypeId": <here is inputType id>
        "content": <here is content>
        "language": <here is language of content>
        "summary": <here is summary of content>
        "relatedContents": [
          <here is content id>
          ...
        ]
      }
    }
  ```
  * read content
    - get contents
    ```
    Query:
      query($param: ContentQueryInput!){
        findContent(param: $param){
          data {
            _id
            name
            inputTypeId
            content
            summary
            relatedContents {
              _id
              name
              inputTypeId
              content
              summary
            }
          }
          status
          message
          errorCode
          errorData
        }
      }

    Variable:
      {
        "param": {
          "_id": <here is content id>
          "inputTypeId": <here is inputType id>
          "language": <here is language>
        }
      }
    ```
### Error Status for create and update content
  * create a content when terms not accepted
  ```
  message: "terms not accepted"
  errorCode: "termsNotAccepted"
  ```
  * create a content with missing fields
  ```
  errorCode: "missing-fields"
  errorData: ["empty-<missing field name>", ...]
  ```
  * create a content with invalid relatedContents
  ```
  errorCode: "invalid-relatedContents-id"
  errorData: ["<here is invalid content id>", ...]
  ```
  * create a content with language which has more than 6 letters
  ```
  errorCode: "contents-validation-failed"
  message: "current language value is longer than the maximum allowed length(6)"
  ```
  * update a content when terms not accepted
  ```
  message: "terms not accepted"
  errorCode: "termsNotAccepted"
  ```
  * update a content without content id
  ```
  errorCode: "missing-object-id"
  ```
  * update a content with invalid content id
  ```
  errorCode: "invalid-object-id"
  ```
  * update a content with invalid relatedContents
  ```
  errorCode: "invalid-relatedContents-id"
  errorData: ["<here is invalid content id>", ...]
  ```
  * update a content with non exist content id
  ```
  errorCode: "empty-content"
  ```
  * update a content fail due to mongoDB connection
  ```
  errorCode: "unknown"
  message: <here is mongoDB error message>
  ```
  * read content when terms not accepted
  ```
  message: "terms not accepted"
  errorCode: "termsNotAccepted"
  ```
  * read content with invalid content id
  ```
  errorCode: "invalid-object-id"
  ```
And then the time is for record decision on Content
### Query for record decision
  * record decision on content
  ```
  Query:
    mutation($decision: ContentDecisionInput!){
      recordDecisionOnContent(decision: $decision){
        data {
          _id
          contentId
          decision
          levelId
          formulaocr
          language
        }
        status
        message
        errorCode
        errorData
      }
    }

  Variable:
    {
      "decision": {
        "contentId": <here is content id>
        "decision": <here is decision(yes/maybe/no)>
        "levelId": <here is levelContent id>
        "formulaocr": <here is latex>
        "language": <here is language>
      }
    }
  ```
### Error Status for record decision Query
  * Record decision when terms not accepted
  ```
  message: "terms not accepted"
  errorCode: "termsNotAccepted"
  ```
  * Record decision with empty fields
  ```
  errorCode: "missing-fields" 
  errorData: "empty-<fieldName1>, empty-<fieldName2>, "
  ```
  * Record decision with inValid contentId
  ```
  errorCode: "invalid-content-id"
  message: "record decision on content fail"
  ```
  * Record decision with inValid levelId
  ```
  errorCode: "invalid-content-id"
  message: "Invalid levelId provided"
  ```
  * Record decision with non-exist contentId
  ```
  errorCode: "empty-content-id"
  message: "record decision on content fail"
  ```
  * Record decision with non-exist levelId
  ```
  errorCode: "empty-level-id"
  message: "Non exist levelId provided"
  ```
  * Record decision with incorrect levelId
  ```
  errorCode: "invalid-content-level-id"
  message: "levelId which does not have inputType provided"
  ```
  * Record decision with incorrect levelId
  ```
  errorCode: "invalid-content-level-id"
  message: "levelId which does not have levels inputType provided"
  ```
And then the time is for query Content performance according to ratio of decision
### Query for Content performance
  * content performance query
  ```
  Query:
    mutation($param: ContentPerformanceQueryInput!){
      queryContentPerformance(param: $param){
        data {
          content {
            _id
            name
            inputTypeId
            content
            language
            summary
            relatedContents
          }
          ratio
          countOfYes
          countOfNo
        }
        status
        message
        errorCode
        errorData
      }
    }

  Variable:
    {
      "param": {
        "ratioLow": <here is lowest ratio>
        "ratioHigh": <here is highest ratio>
        "limit": <here is limit of content for querying>
        "contents": [
          <here is content id>
          <here is content id>
          ...
        ]
      }
    }
  ```
### Error Status for content performance query
  * query content performance when terms not accepted
  ```
  message: "terms not accepted"
  errorCode: "termsNotAccepted"
  ```
  * query content performance with invalid contents
  ```
  errorCode: "invalid-contents"
  errorData: ["<here is invalid content id>", ...]
  ```

### Error list of database connection fail
  * create region fail
  ```
  message: "create region fail"
  errorCode: "database-connection-fail"
  errorData: [database connection error message]
  ```
  * update region fail
  ```
  message: "update region fail"
  errorCode: "database-connection-fail"
  errorData: [database connection error message]
  ```
  * find region fail
  ```
  message: "find region fail"
  errorCode: "database-connection-fail"
  errorData: [database connection error message]
  ```
  * check whether current formula ocr result already exist fail
  ```
  message: "convert image to latex fail"
  errorCode: "database-connection-fail"
  errorData: [database connection error message]
  ```
  * save formula ocr result fail
  ```
  message: "convert image to latex fail"
  errorCode: "database-connection-fail"
  errorData: [database connection error message]
  ```
  * check whether current formula ocr result already exist fail
  ```
  message: "convert image to latex fail"
  errorCode: "database-connection-fail"
  errorData: [database connection error message]
  ```
  * save formula ocr result fail
  ```
  message: "convert image to latex fail"
  errorCode: "database-connection-fail"
  errorData: [database connection error message]
  ```
  * find inputType fail
  ```
  message: "find inputType fail"
  errorCode: "database-connection-fail"
  errorData: [database connection error message]
  ```
  * find content fail
  ```
  message: "find content fail"
  errorCode: "database-connection-fail"
  errorData: [database connection error message]
  ```
  * record content decision fail
  ```
  message: "record decision on content fail"
  errorCode: "database-connection-fail"
  errorData: [database connection error message]
  ```

## Configuration

Default configurations is located in src/config/defaults/ and the application configuration is located in src/config/database.json

# Cors

Name | Description | Default
--- | --- | ---
cors | Array of host urls which are set in cors header | ["http://localhost:8000", "http://localhost:8000"]
port | Server port to listen on | 3001
playground | If true enable graphql playground | false for prod and true for dev
