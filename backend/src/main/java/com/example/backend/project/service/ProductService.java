package com.example.backend.project.service;

import com.example.backend.project.model.Product;
import com.example.backend.project.repository.ProductRepo;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;

@Service
public class ProductService {

    @Autowired
    private ProductRepo Repo;
    public List<Product> getallproducts() {
       return Repo.findAll();
    }

    public List<Product> searchProducts(String keyword) {
        return Repo.findByNameContainingIgnoreCaseOrBrandContainingIgnoreCaseOrCategoryContainingIgnoreCase(
                keyword, keyword, keyword);
    }

    public Product getProductById(int id) {
        return Repo.findById(id).orElse(null);
    }

    public Product addProduct(Product products, MultipartFile imageFile) throws IOException {
        products.setImageName(imageFile.getOriginalFilename());
        products.setImageType(imageFile.getContentType());
        products.setImageData(imageFile.getBytes());

        return Repo.save(products);
    }

    public Product updateProduct(int id, Product product, MultipartFile imageFile) throws IOException {
        product.setImageData(imageFile.getBytes());
        product.setImageName(imageFile.getOriginalFilename());
        product.setImageType(imageFile.getContentType());
        return Repo.save(product);

    }

    public void deleteProduct(int id) {
        Repo.deleteById(id);
    }
}
