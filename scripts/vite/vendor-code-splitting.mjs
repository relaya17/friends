export const vendorCodeSplitting = {
  groups: [
    {
      name: "react-vendor",
      test: /node_modules[\\/](?:react|react-dom|scheduler)[\\/]/,
      priority: 30
    },
    {
      name: "ui-vendor",
      test: /node_modules[\\/](?:@mui|@emotion)[\\/]/,
      priority: 20
    },
    {
      name: "firebase-vendor",
      test: /node_modules[\\/](?:firebase|@firebase)[\\/]/,
      priority: 20
    },
    {
      name: "vendor",
      test: /node_modules[\\/]/,
      priority: 0
    }
  ]
};
