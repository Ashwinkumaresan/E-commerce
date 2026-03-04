from django.shortcuts import render
from rest_framework.views import APIView
import random
from django.core.cache import cache
from django.contrib.auth.models import User
from rest_framework.response import Response
from rest_framework import status
from django.core.mail import EmailMessage  
from django.conf import settings
from .models import BuyerProfileModel,SellerProfileModel,ProductModel,CartModel,CategoryModel,OrdersModels,SubCategoryModel
from rest_framework.permissions import IsAuthenticated
from .serializers import ProductSerializer,CartSerializer,CategorySerializer,DetailedProductSerializer,OrderSerializer,SubcategorySerializer

from keras import layers

import tensorflow as tf
import numpy as np
from PIL import Image
from io import BytesIO
from rest_framework.parsers import MultiPartParser, FormParser
# Create your views here.

def generateOTP():
    otp=""
    for i in range(6):
        otp+=str(random.randint(0,9))
    return otp

def join(arr):
    if type(arr)==type("str"): 
        arr=arr.split(",")
    str=""
    for i in arr:
        str+=i
    return str

class EmailView(APIView):
    def post(self,request):
        data=request.data
        if not data.get("email"):
            return Response({"email":"Failed","error":"email required"},status.HTTP_400_BAD_REQUEST)
        user=User.objects.filter(email=data.get("email")).first()
        if user:
            return Response({"email":"Failed","error":"email already exists"},status.HTTP_400_BAD_REQUEST)
        otp=generateOTP()
        print(otp)
        cache.set(data.get("email"),otp,600)
        subject="otp for signup"
        body=f"<h1>OTP:{otp}</h1>"
        email=EmailMessage(
            subject=subject,
            body=body,
            from_email=settings.EMAIL_HOST_USER,
            to=[data.get("email")],
        )        
        email.content_subtype="html"
        email.send()
        return Response({"email":"OTP send successfully","otp":otp},status.HTTP_200_OK)
    
class OTPView(APIView):
    def post(self,request):
        data=request.data
        email=data.get("email")
        if email is None:
            return Response({"otp":"Failed","error":"email required"},status.HTTP_400_BAD_REQUEST)
        if not join(data.get("otp")):
            return Response({"otp":"Failed","error":"otp is  required"},status.HTTP_400_BAD_REQUEST)
        if join(data.get("otp")) != cache.get(email):
            print(cache.get(email))
            return Response({"otp":"Failed","error":"Wrong OTP"},status.HTTP_400_BAD_REQUEST)
        return Response({"otp":"Successful"},status.HTTP_200_OK)        

class SetPasswordView(APIView):
    def post(self,request):
        data=request.data
        email=data.get("email")
        if email is None:
            return Response({"password":"Failed","error":"email required"},status.HTTP_400_BAD_REQUEST)
        data=request.data
        if not data.get("password") or not data.get("confirmPassword"):
            return Response({"password":"Failed","error":"password and confirmPassword required"},status.HTTP_400_BAD_REQUEST)
        if data.get("password")!=data.get("confirmPassword"):
            return Response({"password":"Failed","error":"password and confirmPassword should be same"},status.HTTP_400_BAD_REQUEST)
        if not join(data.get("otp")):
            return Response({"password":"Failed","error":"otp is  required"},status.HTTP_400_BAD_REQUEST)
        if join(data.get("otp")) != cache.get(email):
            print(cache.get(email))
            return Response({"password":"Failed","error":"Wrong OTP"},status.HTTP_400_BAD_REQUEST)
        user=User(username=email)
        user.set_password(data.get("password"))
        user.save()
        if(data.get("customerType")=="buyer"):
            BuyerProfileModel(
                user=user
            ).save()
        elif(data.get("customerType")=="seller"):
            SellerProfileModel(
                user=user
            ).save()
        return Response({"password":"Successful"},status.HTTP_201_CREATED)

class CreateProductView(APIView):
    permission_classes=[IsAuthenticated]
    def post(self,request):
        user=self.request.user
        data=request.data
        seller=SellerProfileModel.objects.filter(user=user).first()
        if not seller:
            return Response({"error":"only sellers can add products"},status.HTTP_400_BAD_REQUEST)
        ProductModel(
            owner=user,
            title=data.get("title"),
            brand=data.get("brand"),
            categoryName=data.get("categoryName"),
            subcategoryName=data.get("subcategoryName"),
            price=data.get("price"),
            offer=data.get("offer"),
            description=data.get("description"),
            color=data.get("color"),
            image=data.get("image"),
            others=data.get("others"),
            rating=data.get("rating"),
            review=data.get("review")
        ).save()

        return Response({"addPost":"Successful"},status=status.HTTP_201_CREATED)
        
class ViewProduct(APIView):
    def get(self, request,id=None):
        data=request.data
        if id:
            products=ProductModel.objects.filter(pk=id).first()
            if not products:
                return Response({"Products":"Not found"},status.HTTP_404_NOT_FOUND)
            serializer=ProductSerializer(products)
            return Response(serializer.data,status.HTTP_200_OK)
        else:
            products=ProductModel.objects.all()
            if not products:
                return Response({"Products":"Not found"},status.HTTP_404_NOT_FOUND)
            serializer=ProductSerializer(products,many=True)
            return Response(serializer.data,status.HTTP_200_OK) 
        
class DeleteProductView(APIView):
    permission_classes=[IsAuthenticated]
    def delete(self,request,id=None):
        user=request.user                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               
        data=request.data
        product=ProductModel.objects.filter(pk=id).first()
        if product.owner!=user:
            return Response({"error":"only owner can delete the product"},status.HTTP_400_BAD_REQUEST)
        product.delete()
        return Response({"ProductDelete":"Successful"},status.HTTP_200_OK) 
    
class AddCartView(APIView):
    permission_classes=[IsAuthenticated]
    def post(self,request,id=None):
        user=request.user
        data=request.data
        product=ProductModel.objects.filter(pk=id).first()
        if not product:
            return Response({"error":"No product found"},status.HTTP_404_NOT_FOUND)
        cart=CartModel.objects.filter(product=product,user=user).first()
        print(cart)
        if cart:
            return Response({"error":"This product is already in cart"},status.HTTP_200_OK)
        CartModel(
            product=product,
            user=user,
            quantity=data.get("quantity")
        ).save()
        return Response({"AddToCart":"Successful"},status.HTTP_200_OK)
    
class ListCartProductsView(APIView):
    permission_classes=[IsAuthenticated]
    def get(self,request):
        user=request.user
        cart=CartModel.objects.filter(user=user).all()
        if not cart:
            return Response({"error":"Nothing in cart"},status.HTTP_204_NO_CONTENT)
        serializer=CartSerializer(cart,many=True)
        return Response(serializer.data,status.HTTP_200_OK)
    
class EditCartProductView(APIView):
    permission_classes=[IsAuthenticated]
    def patch(self,request,id=None):
        data=request.data
        user=request.user
        product=ProductModel.objects.filter(pk=id).first()
        if not product:
            return Response({"error":"Product not found"},status.HTTP_404_NOT_FOUND)
        cart=CartModel.objects.filter(product=product,user=user).first()
        if not cart:
            return Response({"error":"Product not found in the cart"},status.HTTP_404_NOT_FOUND)
        cart.quantity=data.get("quantity")
        cart.save()
        return Response({"editCartProduct":"Successful"},status.HTTP_200_OK)
    
class CartProductsCountView(APIView):
    permission_classes=[IsAuthenticated]
    def get(self,request):
        user=request.user
        count=CartModel.objects.filter(user=user).count()
        if count==0:
            return Response({"error":"Nothing in cart"},status.HTTP_204_NO_CONTENT)
        return Response({"count":count},status.HTTP_200_OK)
        
class CartProductView(APIView):
    permission_classes=[IsAuthenticated]
    def get(self,request,id=None):
        user=request.user
        product=ProductModel.objects.filter(pk=id).first()
        if not product:
            return Response({"error":"Product not found"},status.HTTP_404_NOT_FOUND)  
        cart=CartModel.objects.filter(product=product,user=user).first()
        if not cart:
            return Response({"product":"Product is not  in the cart"},status.HTTP_200_OK)  
        return Response({"product":"Product is in the cart"},status.HTTP_200_OK)

class DeleteCartProductView(APIView):
    permission_classes=[IsAuthenticated]
    def delete(self,request,id=None):
        data=request.data
        user=request.user
        product=ProductModel.objects.filter(pk=id).first()
        if not product:
            return Response({"error":"Product not found"},status.HTTP_404_NOT_FOUND)
        cart=CartModel.objects.filter(product=product,user=user).first()
        if not cart:
            return Response({"error":"Product not found in the cart"},status.HTTP_404_NOT_FOUND)
        cart.delete()
        return Response({"deleteCartProduct":"Successful"},status.HTTP_200_OK)
    
class CategoriesListView(APIView):
    def get(self,request):
        category=CategoryModel.objects.all()
        if not category:
            return Response({"error":"No categories"},status.HTTP_404_NOT_FOUND)
        serializer=CategorySerializer(category,many=True)
        return Response(serializer.data,status.HTTP_200_OK)
    
class CategoryProductListView(APIView):
    def get(self,request,id=None):
        category=CategoryModel.objects.filter(pk=id).first()
        if not category:
            return Response({"error":"No categories"},status.HTTP_204_NO_CONTENT)
        products=ProductModel.objects.filter(categoryName=category).all()
        if not products:
            return Response({"error":"No product in the category"},status.HTTP_204_NO_CONTENT)
        serializer=ProductSerializer(products,many=True)
        return Response(serializer.data,status.HTTP_200_OK)
    
class SubCategoryListView(APIView):
    def get(self,requset,id=None):
        category=CategoryModel.objects.filter(pk=id).first()
        if not category:
            return Response({"error":"No categories"},status.HTTP_404_NOT_FOUND)
        subcategory=SubCategoryModel.objects.filter(category=category).all()
        if not subcategory:
            return Response({"error":"No subcategories"},status.HTTP_404_NOT_FOUND)
        serializer=SubcategorySerializer(subcategory,many=True)
        return Response(serializer.data,status.HTTP_200_OK)
    
class SubcategoryProductListView(APIView):
    def get(self,request,id=None):
        subcategory=SubCategoryModel.objects.filter(pk=id).first()
        if not subcategory:
            return Response({"error":"No subcategories"},status.HTTP_404_NOT_FOUND)
        products=ProductModel.objects.filter(subcategoryName=subcategory).all()
        if not products:
            return Response({"error":"No product in the category"},status.HTTP_204_NO_CONTENT)
        serializer=ProductSerializer(products,many=True)
        return Response(serializer.data,status.HTTP_200_OK)
    
class BuyNowProductView(APIView):
    permission_classes=[IsAuthenticated]
    def post(self,request,id=None):
        data=request.data
        product=ProductModel.objects.filter(pk=id).first()
        if not product:
            return Response({"error":"No product found"},status.HTTP_404_NOT_FOUND)
        quantity=data.get("quantity")
        finalPrice=product.offerPrice*quantity
        serializer=DetailedProductSerializer(product).data
        serializer["finalPrice"]=finalPrice
        return Response(serializer,status.HTTP_200_OK)
    
class PlaceOrderView(APIView):
    permission_classes=[IsAuthenticated]
    def post(self,request,id=None):
        data=request.data
        user=request.user
        product=ProductModel.objects.filter(pk=id).first()
        if not product:
            return Response({"error":"Product not found"},status.HTTP_404_NOT_FOUND)
        finalPrice=product.offerPrice*data.get("quantity")
        order=OrdersModels(
                user=user,
                product=product,
                finalPrice=finalPrice,
                quantity=data.get("quantity"),
                days=random.randint(5,10)
        )
        order.save()

        subject="order placed"
        body=f"<h1></h1>"
        body = f"""
                <body style="font-family: Arial, sans-serif; background-color: #f9f9f9; margin: 0; padding: 20px;">
                <table width="100%" cellpadding="0" cellspacing="0" style="max-width: 600px; margin: auto; background-color: #ffffff; border-radius: 8px; padding: 20px;">
                    <tr>
                    <td align="center" style="background-color: #000; color: #fff; padding: 15px 0; font-size: 22px; font-weight: bold;">
                        Order Confirmed 🎉
                    </td>
                    </tr>
                    <tr>
                    <td style="padding: 25px; color: #333;">
                        <h2 style="margin-top: 0;">Hi {user.username},</h2>
                        <p>Thank you for shopping with <b>Snapdeal</b>! We’ve received your order and it’s now being processed.</p>

                        <p><b>Order ID:</b> {order.id}<br>
                        <b>Items:</b> {product.title}<br>
                        <b>Total Amount:</b> ₹{finalPrice}<br>
                        <b>Payment Method:</b>UPI<br>
                        <b>Expected Delivery Within:</b> {order.days} days</p>

                        <p>You can track your order anytime using the link below:</p>

                        <p>If you have any questions, feel free to contact us at 
                        <a href="mailto:{settings.EMAIL_HOST_USER}" style="color: #000;">{settings.EMAIL_HOST_USER}</a>.
                        </p>

                        <p>Thanks again for choosing us — we hope you love your purchase! 💙</p>

                        <p>Warm regards,<br>
                        <b>The Snapdeal Team</b></p>

                        <hr style="border: none; border-top: 1px solid #ddd; margin: 30px 0;">

                        <p style="font-size: 12px; color: #777; text-align: center;">
                        © 2025 Snapdeal | <a href="https://e-commerce-client-rep.vercel.app/#/" style="color: #000;">Visit Our Site</a>
                        </p>
                    </td>
                    </tr>
                </table>
                </body>
                """
        email=EmailMessage(
            subject=subject,
            body=body,
            from_email=settings.EMAIL_HOST_USER,
            to=[user],
        )        
        email.content_subtype="html"
        email.send()

        return Response({"Order placed":"Successful"},status.HTTP_200_OK)
    
class ListOrderView(APIView):
    permission_classes=[IsAuthenticated]
    def get(self,request):
        user=request.user
        orders=OrdersModels.objects.filter(user=user).all()
        if not orders:
            return Response({"error":"No orders"},status.HTTP_204_NO_CONTENT)
        serializer=OrderSerializer(orders,many=True).data
        return Response(serializer,status.HTTP_200_OK)
    
class DeleteOrderView(APIView):
    permission_classes=[IsAuthenticated]
    def delete(self,request,id=None):
        user=request.user
        order=OrdersModels.objects.filter(user=user,pk=id).first()
        if not order:
            return Response({"error":"No orders"},status.HTTP_204_NO_CONTENT)
        order.delete()
        return Response({"Order delete":"Successful"},status.HTTP_200_OK)
    
class DLView(APIView):
    parser_classes = [MultiPartParser, FormParser]
    
    MODEL = tf.keras.layers.TFSMLayer(
        'C:\\Users\\DELL\\OneDrive\\Desktop\\REP\\Snapdeal\\User\\1',
        call_endpoint='serving_default'
    )
    
    CLASS_NAMES = ['Formal', 'Headset', 'Phone']

    def read_file_as_image(self, data) -> np.ndarray:
        image = Image.open(BytesIO(data))
        image = image.resize((256, 256))  # Match training size
        return np.array(image)

    def predict(self, model, file):
        # Read uploaded file and convert to numpy array
        image = self.read_file_as_image(file.read())
        
        # Preprocess
        img_array = tf.keras.preprocessing.image.img_to_array(image)
        img_array = tf.expand_dims(img_array, 0)  # Create batch

        # Predict
        predictions = model(img_array)

        # Handle both dict and tensor outputs safely
        if isinstance(predictions, dict):
            predictions = list(predictions.values())[0]

        predicted_class = self.CLASS_NAMES[np.argmax(predictions[0])]
        confidence = round(100 * (np.max(predictions[0])), 2)

        return predicted_class, confidence

    def post(self, request):
        file = request.FILES["image"]
        predicted_class, confidence = self.predict(self.MODEL, file)
        print("++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++>",predicted_class)

        # subcategory=SubCategoryModel.objects.filter(category=predicted_class).first()
        # print("------------------------------>",subcategory)
        # if not subcategory:
        #     return Response({"error":"No subcategories"},status.HTTP_200_OK)

        result = {
            'prediction': predicted_class,
            'confidence': confidence
        }

        return Response(result, status=status.HTTP_200_OK)

DLClass = DLView.as_view()



# py manage.py runserver 0.0.0.0:8000