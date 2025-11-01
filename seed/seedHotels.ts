import Hotel from "@/database/models/hotel.schema";


const hotelSeeder = async () => {
  try {
    const existingHotels = await Hotel.find().lean();
    if (existingHotels.length > 0) {
      console.log(`ℹ️  ${existingHotels.length} hotels already exist. Skipping seeding.`);
      return existingHotels;
    }

    const hotels = [
      {
        name: "Aarya Hotel and Spa - Eternal Heritage",
        location: {
          city: "Kathmandu",
          country: "Nepal",
          address: "Thamel Marg",
        },
        amenities: ["Free Wi-Fi", "Spa", "Pool", "Ocean View", "Restaurant", "Parking"],
        photos: [
          "https://cf.bstatic.com/xdata/images/hotel/max1024x768/703530533.jpg?k=dad1a3686382aef704f5b8a2bde90832d6513ac9c9952ad0d8d5c099108dc1af&o=",
          "https://cf.bstatic.com/xdata/images/hotel/max1024x768/698098461.jpg?k=21ec02a8b125c904d17ea6c0a7df03bb814fb818a61c48be2b51aaf6962f02bc&o=",
          "https://cf.bstatic.com/xdata/images/hotel/max1024x768/698098348.jpg?k=251fd45998ecb3971f7a47fdd744186c0c9a2830257f45d364114526db9e9cce&o=",
        ],
      },
      {
        name: "Lemon Tree Premier",
        location: {
          city: "Kathmandu",
          country: "Nepal",
          address: "Taulung Chautare Marg",
        },
        amenities: ["Free Wi-Fi", "Spa", "Pool", "Ocean View", "Restaurant", "Parking"],
        photos: [
          "https://cf.bstatic.com/xdata/images/hotel/max1024x768/555886539.jpg?k=9ed341a041474314d716dd25db60c302fa0e4a5d54c9afd24912c0e57a4f37af&o=",
          "https://cf.bstatic.com/xdata/images/hotel/max1024x768/555886204.jpg?k=5532d4fdc2e02b41bd82ff6982ada128a26a8651fc737ee03cfecf42f3e22230&o=",
        ],
      },
      {
        name: "Hotel Barahi",
        location: {
          city: "Kathmandu",
          country: "Nepal",
          address: "Kantipath Road, Thamel",
        },
        amenities: ["Wildlife Tours", "Infinity Pool", "Free Breakfast", "Bar Lounge"],
        photos: [
          "https://cf.bstatic.com/xdata/images/hotel/max1024x768/475915438.jpg?k=207d9d85b041e552b018910dddc25b9c3284958eb7a2439ad259f4bddcb91323&o=",
          "https://cf.bstatic.com/xdata/images/hotel/max1024x768/475915206.jpg?k=dd03b0ba839654f9f9237d74f1e8d68cc9f3ac630057eed491e15d6c72c51f3d&o=",
        ],
      },
    ];

    const seededHotels = await Hotel.insertMany(hotels);
    console.log(`✅ Successfully seeded ${seededHotels.length} hotels.`);
    return seededHotels;
  } catch (error) {
    console.error("❌ Error seeding hotels:", error);
    return null;
  }
};

export default hotelSeeder;
