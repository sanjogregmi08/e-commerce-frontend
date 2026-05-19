export const formatproductsData = (products) => {
  return products?.map((product) => ({
    id: product._id.toString(),
    content: `${product.name} ${product.description} ${product.category
      .split(",")
      .join(" ")}`.toLowerCase(),
  }));
};

// export const formatUserSkills = (skillsString) => {
//   return skillsString.split(",").join(" ").toLowerCase();
// };

const calculateTermFrequency = (term, document) => {
  const words = document.split(" ");
  const termCount = words.filter((word) => word === term).length;
  return termCount / words.length;
};

const calculateInverseDocumentFrequency = (term, allDocuments) => {
  const docsWithTerm = allDocuments.filter((doc) =>
    doc.content.includes(term)
  ).length;
  return Math.log(allDocuments.length / (1 + docsWithTerm)); 
};

const calculateTfIdf = (document, allDocuments) => {
  const terms = new Set(document.split(" ")); 
  const tfidf = {};

  terms.forEach((term) => {
    const tf = calculateTermFrequency(term, document);
    const idf = calculateInverseDocumentFrequency(term, allDocuments);
    tfidf[term] = tf * idf;
  });

  return tfidf;
};

const dotProduct = (vecA, vecB) => {
  let product = 0;
  for (const key in vecA) {
    if (vecB[key]) {
      product += vecA[key] * vecB[key];
    }
  }
  return product;
};

const magnitude = (vector) => {
  let sum = 0;
  for (const key in vector) {
    sum += vector[key] * vector[key];
  }
  return Math.sqrt(sum);
};

const cosineSimilarity = (vecA, vecB) => {
  const dotProd = dotProduct(vecA, vecB);
  const magnitudeA = magnitude(vecA);
  const magnitudeB = magnitude(vecB);

  return dotProd / (magnitudeA * magnitudeB);
};


export const recommendproductsBasedOnCurrentproduct = (currentproductId, allproducts) => {

console.log("sent product",allproducts)

  const formattedproducts = formatproductsData(allproducts);


  const tfIdfVectors = formattedproducts?.map((product) => ({
    id: product.id,
    product:product,
    vector: calculateTfIdf(product.content, formattedproducts),
  }));

  const currentproduct = tfIdfVectors?.find((product) => product.id === currentproductId);

  if (!currentproduct) return [];

  const similarities = tfIdfVectors
    .filter((product) => product.id !== currentproductId)
    .map((product) => ({
      id: product.id,
      product:product,
      score: cosineSimilarity(currentproduct.vector, product.vector),
    }))
    .sort((a, b) => b.score - a.score); 

  const topScore = similarities.length > 0 ? similarities[0].score : 0;

  const threshold = topScore * 0.5;

  return similarities
    .filter((similarity) => similarity.score >= threshold)
    .slice(0, 3);
};