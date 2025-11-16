import dayjs from 'https://unpkg.com/supersimpledev@8.5.0/dayjs/esm/index.js';

export const deliveryOptions = 
[{
  id: '1',
  deliveryDays: 6,
  priceCents: 0
},

{
  id: '2',
  deliveryDays: 3,
  priceCents: 499
},

{
  id: '3',
  deliveryDays: 1,
  priceCents: 999
}];

function isWeekend(date) 
{
  const dayOfWeek = date.format('dddd');
  return dayOfWeek === 'Saturday' || dayOfWeek === 'Sunday';
}

export function getDeliveryOption(deliveryOptionId)
{
  let deliveryOption;

  deliveryOptions.forEach((option) => 
  {
    if(deliveryOptionId === option.id)
      deliveryOption = option;
  })
  
  return deliveryOption || deliveryOptions[0];
}

export function calculateDeliveryDate(deliveryOption)
{
  let deliveryDate = dayjs();
  let remainingDays = deliveryOption.deliveryDays;

  while(remainingDays > 0)
  {
    deliveryDate = deliveryDate.add(1, 'day');
    if(!isWeekend(deliveryDate))
      remainingDays--;
  }
  return deliveryDate.format('dddd, MMMM D');
}
