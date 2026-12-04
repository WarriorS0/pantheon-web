`GET ./api/v1/create-session`

`Generate and returns session id`
```
{ id:<id:int> }
```

`GET ./api/v1/get-session?id=<id>`

 `Parameter: id:int (mandatory)`

```
HTTP Code = 204 if session exists else 404
```

`GET ./api/v1/ok`

```
{
}
```

`GET ./api/v1/tcg/filters`
```
{
  "rarity": [
    { "name": "Common", "value": 1 },
    { "name": "Uncommon", "value": 2 },
    { "name": "Rare", "value": 3 },
    { "name": "Epic", "value": 4 },
    { "name": "Legendary", "value": 5 }
  ],
  "exclusive": [
    { "name": "Non-exclusive", "value": false },
    { "name": "Exclusive", "value": true }
  ],
  "period": [
    { "name": "Past", "value": 1 },
    { "name": "Present", "value": 2 },
    { "name": "Future", "value": 3 }
  ]
}
```

`GET ./api/v1/tcg/card?exclusive={boolean}&rarity={value:int}&period={value:int}`

```
Parameters:
    exclusive:boolean (optional)
    rarity:int (optional)
    period:int (optional)
```

```
{
    card_list: [
        {
            id: <id:int>
            name: <name:string>
            attack: <value:int>
            hit_points: <value:int>
            rarity: <value:int>
            exclusive: <value:boolean>
            period: <value:int>
            image_url: <url:URL>
            description: <description:string>
        },
        ...
    ]
}
```

`GET ./api/v1/tcg/card/{id}`

```
{
    id: <id:int>
    name: <name:string>
    attack: <value:int>
    hit_points: <value:int>
    rarity: <value:int>
    exclusive: <value:boolean>
    period: <value:int>
    image_url: <url:URL>
    description: <description:string>
}
```

`GET ./api/v1/tcg/fight?origin={id}&opponent={id}&origin_hp={value}&opponent_hp={value}`

```
Parameters:
    origin:int (mandatory)
    opponent:int (mandatory)
    origin_hp:int (mandatory)
    opponent_hp:int (mandatory)
```

```
{
    hit_points_origin: <value:int>
    hit_points_opponent: <value:int>
}
```

`GET ./api/v1/tcg/draw?sessionId={id}&period={value}`

```
Parameters:
    sessionId:int (mandatory)
    period:int (mandatory)
    
(Side effect: Adds the draw card in the session inventory and consumes 1 token)
```

```
{
    id: <id:int>
    name: <name:string>
    attack: <value:int>
    hit_points: <value:int>
    rarity: <value:int>
    exclusive: <value:boolean>
    period: <value:int>
    image_url: <url:URL>
    description: <description:string>
}

HTTP Code = 
403 if given session doesn't exist
400 if given period is invalid
409 if no more card available to draw for the specified session
```

`GET ./api/v1/tcg/get-inventory?sessionId={id}`

```
Parameter: sessionId:int (mandatory)

Returns a list of the cards owned by the specified session
```
```
{
    [
        {
        id: <id:int>
        name: <name:string>
        attack: <value:int>
        hit_points: <value:int>
        rarity: <value:int>
        exclusive: <value:boolean>
        period: <value:int>
        image_url: <url:URL>
        description: <description:string>
        },
        ...
    ]
}

HTTP Code 403 if the session doesn't exists
```

`GET ./api/v1/tcg/get-tokens?sessionId={id}`

```
Parameter: sessionId:int (mandatory)

Returns the amount of tokens owned by the specified session
```

```
1
```

`POST ./api/v1/tcg/add-token?sessionId={id}&amount={value}`

```
Parameter:
    sessionId:int (mandatory)
    amount:int (mandatory)
```

```
{
    "sessionId":1
    "amount":1
}
```